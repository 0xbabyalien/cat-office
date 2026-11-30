# Cat Office

A 3D voxel-cat virtual office built with **Vite** and **Three.js** to visualize AI agent workspaces and monitor **Hermes Agent** activity in real time.

## Preview

![Cat Office 3D Virtual Workspace](docs/preview.png)

> Add a screenshot of the running interface at `docs/preview.png` (or update the path above) to display a live preview on GitHub.

## Features

- **3D Voxel Virtual Office (`Three.js`)**: Interactive isometric-style 3D office with zone camera filters, raycast desk picking, hover/click agent popups, WebGL fallback handling, and real-time `working` / `idle` voxel-cat animations.
- **Real-Time Hermes Log Streaming**: Built-in Vite dev-server middleware (`server/hermes-plugin.js`) that tails `agent.log` and streams structured events over Server-Sent Events (`/api/hermes/stream`).
- **Agent Cards & Zone Filtering**: Interactive agent cards with zone filter chips, live status badges (`working` / `idle`), current activity descriptions, and per-agent 24-hour token totals.
- **Token & Latency Analytics (`Tokens` Tab)**: Rolling 24-hour usage dashboard tracking total, input, and output tokens, API call counts, average latency, and proportional usage bars per model and per agent.
- **Live Debug Inspector (`Debug` Tab)**: Real-time SSE connection indicator, active session ID, turn/call/error counters, client uptime timer, last event timestamp, and full chronological event feed.
- **Multi-Language Localization (`i18n`)**: Instant UI language switcher powered by `src/i18n.js` that dynamically updates static interface labels, status badges, popups, analytics panels, and 3D scene labels.

## Quick Start

### Prerequisites

- **Node.js** (v18+ recommended)
- **Hermes Agent** log file at `~/.hermes/logs/agent.log` *(optional — the interface runs gracefully in offline/static mode if no log file or SSE stream is available)*

### Installation & Development

```bash
npm install
npm run dev
```

### Production Build & Preview

```bash
npm run build
npm run preview
```

The production bundle is generated in `dist/`.

> **Static Deployment Note (Vercel / Cloudflare Pages):** The log-tailing plugin (`server/hermes-plugin.js`) hooks into Vite's `configureServer` and only runs during `npm run dev`. When deployed as a static site or served via `npm run preview`, the 3D scene and agent cards operate in offline mode unless `/api/hermes/stream` is provided by a separate SSE backend.

## Configuration

### Environment Variables

Override the default Hermes log file path when starting the dev server:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `HERMES_HOME` | `~/.hermes` | Base Hermes directory (reads `$HERMES_HOME/logs/agent.log`) |
| `HERMES_LOG` | `~/.hermes/logs/agent.log` | Explicit path to the log file (takes precedence over `HERMES_HOME`) |

Example:

```bash
HERMES_LOG=/custom/path/agent.log npm run dev
```

### Customization

- **Zones & Agents (`src/data.js`)**: Configure office zones, filter categories (`FILTERS`), and default agent definitions (`BOTS`, including desk colors and initial states).
- **Provider Mapping (`src/live.js`)**: Update the `PROVIDERS` regex list to map `provider=` fields from `agent.log` to specific 3D desks (`gemini`, `codex`, `router9`).
- **Languages (`src/i18n.js`)**: Add or edit locale entries in `LANGS` and translation dictionaries to customize supported UI languages.

## Architecture & Live Monitoring Pipeline

1. **Log Tailing & SSE Streaming (`server/hermes-plugin.js`)**:
   - On startup, reads up to the last **400 KB** (`400,000` bytes) of `agent.log` and retains the most recent **300** parsed events in memory.
   - Polls log file size every **1 second** (automatically resetting buffer offsets if log rotation or truncation occurs).
   - Serves `/api/hermes/stream` with an initial `snapshot` event followed by incremental `event` pushes and `: ping` keep-alive heartbeats every **15 seconds**.
2. **Log Parsing (`server/parse.js`)**:
   - Parses timestamped Hermes log lines into four structured event types:
     - `turn_start`: `conversation turn: ... model=... provider=... platform=... history=... msg='...'`
     - `api_call`: `API call #N: model=... provider=... in=... out=... total=... latency=...s`
     - `turn_end`: `Turn ended: reason=... model=...`
     - `error`: Any log line with level `WARNING` or `ERROR`
3. **State Aggregation & Status Timeouts (`src/live.js`)**:
   - Connects via `EventSource("/api/hermes/stream")` and tracks the latest **40** feed items (displaying the **12** most recent items in the main live strip and all **40** in the Debug panel).
   - Maps `api_call` `provider=` values using regex matching (`/gemini/i` → `gemini`, `/openai|codex/i` → `codex`, `/9router/i` → `router9`).
   - Evaluates agent status every **1 second**:
     - **Hermes (`hermes`)**: Remains `working` while a conversation turn is active (`turn_start` before `turn_end`) and activity occurred within the last **180 seconds**.
     - **Provider Desks (`gemini`, `codex`, `router9`)**: Switch to `working` for **20 seconds** after receiving an `api_call`.
   - **Token Metrics**: Aggregates token counts (`in`, `out`, `total`), call counts, and average latency over a rolling **24-hour** window (`86,400,000 ms`).

## Project Structure

```text
cat-office/
├── .gitignore               # Git ignore rules
├── index.html               # App HTML shell, tabs, and panel mount points
├── package.json             # Dependencies (three ^0.160.0, vite ^5.4.0) and npm scripts
├── README.md                # Project documentation
├── vite.config.js           # Vite configuration registering hermesLogPlugin
├── server/
│   ├── hermes-plugin.js     # Vite dev-server middleware tailing agent.log over SSE
│   └── parse.js             # Regex parser converting log lines into structured events
└── src/
    ├── cat.js               # Voxel cat mesh builders (head, tail, crown, box helpers)
    ├── data.js              # Office zones, filter keys, and initial agent definitions
    ├── i18n.js              # Multi-language dictionaries, locale helpers, and DOM updater
    ├── live.js              # SSE client, 24h token analytics, and working/idle timers
    ├── main.js              # UI controller: 3D scene events, cards, popups, and tabs
    ├── scene.js             # Three.js scene setup, desks, animations, and raycast picking
    └── style.css            # Responsive layout, cards, badges, progress bars, and tabs
```
