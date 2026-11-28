# AlgoPlay

An interactive cross-platform desktop studio for learning **Algorithms** and **Data Structures (DSA)** with live visualizer charts synchronized line-by-line with **Go**, **Java**, and **C#** sample source code.

---

## Web Version & Download

- **Web App (Browser):** [https://orionnmm.github.io/algo-play/](https://orionnmm.github.io/algo-play/) *(progress saved in browser `localStorage`)*
- **Desktop Releases (macOS, Windows, Linux):** [https://github.com/orionnmm/algo-play/releases/latest](https://github.com/orionnmm/algo-play/releases/latest)

### Direct Downloads (`latest` release)

| Platform | Package | Link |
| --- | --- | --- |
| **macOS** (Apple Silicon + Intel) | Universal Disk Image (`.dmg`) | [AlgoPlay-macOS-universal.dmg](https://github.com/orionnmm/algo-play/releases/latest/download/AlgoPlay-macOS-universal.dmg) |
| **macOS** (Apple Silicon + Intel) | App Archive (`.zip`) | [AlgoPlay-macOS-universal.zip](https://github.com/orionnmm/algo-play/releases/latest/download/AlgoPlay-macOS-universal.zip) |
| **Windows** (`amd64` + `arm64`) | Installer (`.exe`) | [algo-play-amd64_arm64-installer.exe](https://github.com/orionnmm/algo-play/releases/latest/download/algo-play-amd64_arm64-installer.exe) |
| **Windows** (`amd64`) | Portable (`.zip`) | [AlgoPlay-windows-amd64.zip](https://github.com/orionnmm/algo-play/releases/latest/download/AlgoPlay-windows-amd64.zip) |
| **Windows** (`arm64`) | Portable (`.zip`) | [AlgoPlay-windows-arm64.zip](https://github.com/orionnmm/algo-play/releases/latest/download/AlgoPlay-windows-arm64.zip) |
| **Linux** (`amd64`) | Tarball (`.tar.gz`) | [AlgoPlay-linux-amd64.tar.gz](https://github.com/orionnmm/algo-play/releases/latest/download/AlgoPlay-linux-amd64.tar.gz) |
| **Linux** (Arch / Debian / Fedora) | `.pkg.tar.zst`, `.deb`, `.rpm` | [Browse Release Assets](https://github.com/orionnmm/algo-play/releases/latest) |

> **Platform Notes**
> - **macOS:** If Gatekeeper warns on first launch for an ad-hoc signed build, right-click `AlgoPlay.app` → **Open** (allow it in *System Settings → Privacy & Security*), or run `xattr -cr /Applications/AlgoPlay.app`.
> - **Windows:** Requires WebView2 (preinstalled on Windows 10/11; the NSIS installer includes the WebView2 bootstrapper).
> - **Linux:** Requires GTK4 and WebKitGTK 6.0 (`libgtk-4-1` and `libwebkitgtk-6.0-4` on Ubuntu 24.04+/Debian 13+, `gtk4` and `webkitgtk6.0` on Arch/Fedora).
> - **Arch Linux / Hyprland:** Install the `.pkg.tar.zst` asset from [Releases](https://github.com/orionnmm/algo-play/releases/latest) with `sudo pacman -U algo-play-*.pkg.tar.zst`, or install directly from the repo PKGBUILD (`git clone --depth 1 https://github.com/orionnmm/algo-play.git && cd algo-play/packaging/aur && makepkg -si`). If WebKit renders a blank window on Hyprland + NVIDIA, launch with `WEBKIT_DISABLE_DMABUF_RENDERER=1 algo-play`.

### Verify Downloads (Free Checksums & Build Provenance)

Every tagged release includes `SHA256SUMS.txt` and GitHub SLSA build provenance attestations:

```bash
# Verify file checksum
sha256sum -c SHA256SUMS.txt --ignore-missing

# Verify GitHub build provenance (requires GitHub CLI `gh`)
gh attestation verify <downloaded-file> --repo orionnmm/algo-play
```

---

## Features

- **4 Structured Learning Modules (Basic → Intermediate → Advanced):**
  - **Algorithms:** Bubble, Selection, Insertion, Counting, Merge, Quick, Heap Sort, Linear/Binary Search, Sliding Window, Dutch National Flag.
  - **Data Structures:** Arrays & Two Pointers, Stack (LIFO), Queue (FIFO), Valid Parentheses, Singly Linked List, Reverse Linked List, Hash Table, Binary Tree Traversals, BST, Binary Min-Heap.
  - **Graph Theory:** BFS & DFS Traversal, Topological Sort (Kahn's BFS), Dijkstra's Shortest Path.
  - **Dynamic Programming:** Climbing Stairs, Coin Change, House Robber, Longest Increasing Subsequence (LIS).
- **Line-to-Chart Synchronization:** Step forward/backward or click any executed line (`×N`) in **Go**, **Java**, or **C#** to jump directly to its effect on the chart.
- **Topic Documentation:** Dedicated *What is it?*, *How it works*, *When to use*, and *Watch out* notes below each workspace.
- **Monochrome Light & Dark Themes:** 2D tactile programmer UI with full code syntax colors and vivid visualizer state colors.
- **Sound Effects & Local Progress:** Offline Web Audio API feedback with mute toggle and disk-persisted progress (`progress.json`).

---

## Build From Source

### Prerequisites
- Go `1.26+`
- Node.js `20+` & npm
- [Wails v3 CLI](https://v3.wails.io/) (`go install github.com/wailsapp/wails/v3/cmd/wails3@v3.0.0`)

### Development & Local Build
```bash
# 1. Build frontend
cd frontend && npm install && npm run check && npm run build && cd ..

# 2. Run Go tests and build desktop binary
go test -v ./...
go build -tags production -trimpath -buildvcs=false -ldflags="-w -s" -o bin/algo-play

# 3. Run locally as a Web App (browser)
cd frontend && npm run dev
# Or build a standalone Go HTTP server binary:
wails3 task build:server && ./bin/algo-play-server
```

### Multi-Platform Packaging
- **macOS Universal + Windows (`amd64` & `arm64`)** from macOS:
  ```bash
  ./scripts/build-dist.sh
  ```
- **Automated Releases (macOS, Windows, Linux):** Push a version tag (e.g. `git tag v0.1.1 && git push origin v0.1.1`) to trigger [`.github/workflows/release.yml`](.github/workflows/release.yml).
