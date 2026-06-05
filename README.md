# gomc-rest-gui

[日本語 README](README_jp.md)

[![Release](https://img.shields.io/github/v/release/Moge800/gomc-rest-gui)](https://github.com/Moge800/gomc-rest-gui/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/Moge800/gomc-rest-gui/ci.yml?branch=main&label=CI)](https://github.com/Moge800/gomc-rest-gui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Go](https://img.shields.io/badge/Go-1.23%2B-00ADD8?logo=go&logoColor=white)](https://go.dev)
[![Wails](https://img.shields.io/badge/Wails-v2-red)](https://wails.io)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux-lightgrey)](#requirements)

A **lightweight debugging GUI** for [gomc-rest](https://github.com/Moge800/gomc-rest) — a REST API
gateway for Mitsubishi PLCs (MC Protocol 3E/4E). It lets you exercise gomc-rest's endpoints from a
simple screen instead of curl/browser. The GUI is a **standalone HTTP client**; it does **not**
modify or embed gomc-rest itself.

```
[gomc-rest.exe]  ──HTTP──▶  [gomc-rest-gui.exe]
 talks to the PLC           operate / debug from a GUI
 (unmodified)
```

- Built with **Wails v2 (Go) + React/TypeScript**.
- Ships as a single `.exe`, self-contained for **air-gapped / closed networks** (uses the OS WebView).
- **Bilingual UI** (English / Japanese), switchable from the top-right selector.

![gomc-rest-gui (English)](assets/gomc-rest-gui_EN.png)

## Features

Each tab maps to gomc-rest endpoints:

| Tab | Purpose |
| --- | --- |
| **Connection** | Set the gomc-rest base URL, test the connection, and show server config (`readonly` / `enable_remote`). |
| **Dashboard** | `/health`, `/info`, `/metrics` with an optional auto-refresh (interval configurable, 0.1–600 s). |
| **Read** | `/read` — word/bit devices, `dword`/`sint` options, optional auto-refresh. |
| **Write** | `/write` — word or bit values; optional continuous write. Disabled in read-only mode. |
| **Random** | `/random-read` and `/random-write` for non-contiguous addresses. |
| **Remote** | RUN / STOP / PAUSE / LATCH CLEAR / RESET. Requires `-enable-remote`; confirms before executing. |
| **Launcher** | Generate a startup script for gomc-rest from a form — Windows `.bat` or Linux `.sh`, with live preview, validation, and save. Works offline (no connection needed). |

Errors from gomc-rest are shown with clear messages by error `code` (e.g. read-only, busy, PLC error),
localized to the selected language.

The **Launcher** tab builds a gomc-rest startup script (`.bat` / `.sh`) from a form,
with live preview and validation:

![Launcher tab (English)](assets/gomc-rest-gui_launcher_EN.png)

## Requirements

**Windows only — Microsoft Edge WebView2 Runtime** (the GUI renders its UI with it on Windows).
On Linux, Wails uses the system WebKit2GTK backend instead, so WebView2 is **not** needed.
- **Windows 11**: included by default — nothing to do.
- **Windows 10 / Windows Server / clean PCs**: you may need to install it, otherwise
  the app fails to start with a "WebView2 not found" error.
- Download from Microsoft: <https://developer.microsoft.com/en-us/microsoft-edge/webview2/>
- For **closed / air-gapped networks**, use the **Evergreen Standalone Installer** (offline) on
  that page: download it on an internet-connected PC, copy it to the target machine, and run it once.

A running gomc-rest server reachable over HTTP, e.g.:

```powershell
gomc-rest.exe -host 192.168.0.1 -port 5007 -listen :8080
```

Write and remote operations follow the server's `-readonly` / `-enable-remote` flags; when not allowed,
the corresponding buttons are disabled and the reason is shown.

## Usage

1. Start `gomc-rest.exe`.
2. Double-click `gomc-rest-gui.exe`.
3. On the **Connection** tab, enter the base URL (e.g. `http://localhost:8080`) and click **Save & test connection**.
4. Use the other tabs to read/write devices, view metrics, or send remote commands.

> Note: gomc-rest has no authentication. Run it only on isolated FA networks or `localhost`.

## Development

Prerequisites: Go, Node.js, and the [Wails CLI](https://wails.io/).

```powershell
wails dev      # hot-reload development
wails build    # production build -> build/bin/gomc-rest-gui.exe (Windows)
```

Linux build:

```bash
# Requires Linux build deps: gcc, libgtk-3-dev, libwebkit2gtk-4.0-dev
wails build -platform linux/amd64   # -> build/bin/gomc-rest-gui
```

- Go backend (gomc-rest client): `app.go`, `client_*.go`
- React frontend: `frontend/src/` (`App.tsx` and tabs in `frontend/src/tabs/`)
- i18n strings: `frontend/src/i18n/` (`ja.ts` / `en.ts`)
- After changing Go bound methods, run `wails generate module` to regenerate TS bindings.

> The window/taskbar icon comes from `build/appicon.png` (regenerated into `build/windows/icon.ico` on build).

## License

MIT License — see [LICENSE](LICENSE).
