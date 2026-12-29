# AI Office Multi-Agent Orchestrator & Local Python Execution Bridge

Local-first multi-agent engineering workstation (`React 18` + `Vite` + `Tailwind CSS` + `Python HTTP/Subprocess Bridge`) built to coordinate specialized LLM engineering agents across real local repositories from either a desktop workstation or a mobile browser over LAN/tunnel, without exposing provider API keys to tracked project files.

---

## 1. Engineering Problem & Design Rationale

Most multi-agent coding frameworks fall into one of two failure modes on constrained developer hardware (such as 16 GB RAM Windows workstations managing simultaneous Android/Gradle, Next.js, and Python workloads):

1. **Cloud Sandbox Isolation:** Pure browser-based agent sandboxes cannot inspect local uncommitted git trees, execute native `./gradlew assembleDebug --no-daemon` builds, or run Python CAD generators against local hardware assets.
2. **Heavy Container Overhead & Secret Sprawl:** Running multiple Dockerized agent daemons quickly exhausts 16 GB of system memory and frequently leaks `.env` provider tokens across target project folders.

**AI Office Multi-Agent Orchestrator** solves both constraints by splitting responsibilities cleanly into three lightweight layers:
- A browser-based **IDE & Tactical Dispatch UI** (`src/`) that manages role prompts, task queues, file tree inspection, code diffs, and provider failover state.
- A **Dual-Provider LLM Router & Client Keyring** (`src/services/gemini.js`, `groq.js`, `keyring.js`) that keeps inference credentials strictly inside client-side storage while dynamically routing tasks between **Google Gemini 2.0** (large-context architecture & multimodal analysis) and **Groq Llama 3.3** (low-latency code review & rapid iteration).
- A zero-bloat **Python Local Filesystem & Execution Bridge** (`custom_office_server.py` and `bridge/bridge_runner.py`) that exposes deterministic file-read, patch, directory-tree, and single-shot build/verification endpoints over localhost or authenticated LAN.

---

## 2. System Architecture

```text
+-----------------------------------------------------------------------------+
|                  BROWSER WORKSPACE (Desktop IDE / Mobile LAN)               |
|                                                                             |
|  +-----------------------+   +------------------------+   +--------------+  |
|  | LeftTacticalDrawer    |   | IdeWorkspaceLayout     |   | RightTeam    |  |
|  | & TaskCreator         |-->| IsometricOfficeCanvas  |<--| Sidebar &    |  |
|  | (Role & Scope Briefs) |   | CodeViewer / TreeView  |   | Inspector    |  |
|  +-----------------------+   +-----------+------------+   +--------------+  |
|                                          |                                  |
|                             +------------v-------------+                    |
|                             | Multi-LLM Router & Vault |                    |
|                             | - gemini.js (Gemini API) |                    |
|                             | - groq.js   (Groq API)   |                    |
|                             | - keyring.js / storage   |                    |
|                             +-----+--------------+-----+                    |
+-----------------------------------|--------------|--------------------------+
                                    |              |
             HTTPS Inference Calls  |              |  Local JSON RPC / HTTP
         (Keys stay in client mem)  |              |  (Port 8765, zero tokens)
                                    v              v
                     +------------------+   +---------------------------------+
                     | Gemini / Groq    |   | PYTHON LOCAL EXECUTION BRIDGE   |
                     | Cloud Endpoints  |   | - custom_office_server.py       |
                     +------------------+   | - bridge/bridge_runner.py       |
                                            +----------------+----------------+
                                                             |
                                            Single-shot build & file I/O
                                            (No blocking watch daemons)
                                                             v
                                            +---------------------------------+
                                            | LOCAL ENGINEERING REPOSITORIES  |
                                            | - Kotlin / Android (--no-daemon)|
                                            | - Next.js / React static builds |
                                            | - Python ReportLab CAD scripts  |
                                            +---------------------------------+
```

---

## 3. Specialized Agent Roster & Governance

Task routing is organized around six deterministic engineering personas defined in `src/agents/index.js` and `agents/registry.json`:

| Role ID | Engineering Persona | Primary Responsibilities & Verification Scope |
| :--- | :--- | :--- |
| `lead_pm` | **Office Manager (Lead PM)** | Decomposes complex specifications into atomic file-scoped tasks, prevents cross-agent edit collisions, and enforces acceptance criteria. |
| `android_eng` | **Android & Kotlin Specialist** | Authors Kotlin, Jetpack Compose, Material 3, Hilt, and Firestore integration code; validates using single-shot `gradlew assembleDebug --no-daemon`. |
| `web_arch` | **Full-Stack Web Architect** | Builds Next.js, React, Tailwind CSS, and zero-bloat PWA interfaces; validates static export bundle budgets and Core Web Vitals rules. |
| `mech_cad` | **Mechanical & Python CAD Engineer** | Develops parametric Python (`ReportLab` / `Pillow`) technical drawing generators, polymer extrusion calculations, and process schematics. |
| `sec_qa` | **Security & QA Code Reviewer** | Audits diffs for authentication logic flaws, hardcoded credentials, injection vectors, and regressions prior to commit approval. |
| `ops_bridge` | **Repository & CI Worker** | Executes non-interactive status checks, clean staging rules, and release packaging via the Python bridge. |

---

## 4. Repository Structure

```text
ai-office-multi-agent-orchestrator/
|-- README.md                                 # System architecture & operations manual
|-- ARCHITECTURE.md                           # Provider failover & bridge data-flow notes
|-- custom_office_server.py                   # Lightweight Python HTTP workspace server
|-- package.json                              # Frontend & Capacitor build dependencies
|-- vite.config.js                            # Vite bundler configuration (LAN host support)
|-- tailwind.config.js                        # Workspace UI styling tokens
|-- capacitor.config.json                     # Mobile wrapper configuration
|-- .env.example                              # Environment variable template (zero secrets)
|-- agents/
|   |-- ONBOARDING_PROTOCOL.md                # Agent task lifecycle & safety rules
|   `-- registry.json                         # Declarative metadata for specialized agents
|-- bridge/
|   `-- bridge_runner.py                      # Local command runner & filesystem adapter
|-- custom-office-ui/
|   |-- index.html                            # Standalone zero-dependency control surface
|   |-- script.js                             # Direct bridge client for low-memory sessions
|   `-- styles.css                            # Compact dark engineering theme
`-- src/
    |-- main.jsx                              # React application entry point
    |-- App.jsx                               # Top-level state coordinator
    |-- agents/
    |   `-- index.js                          # System prompts, role constraints & routing weights
    |-- components/
    |   |-- IdeWorkspaceLayout.jsx            # Primary multi-pane IDE container
    |   |-- IsometricOfficeCanvas.jsx         # Visual live-status floor view of active agents
    |   |-- OfficeFloor.jsx                   # Agent activity state renderer
    |   |-- LeftTacticalDrawer.jsx            # Project switcher & mission queue
    |   |-- TaskCreator.jsx                   # Structured task brief composer
    |   |-- LiveTreeViewer.jsx                # Real-time local directory tree browser
    |   |-- CodeViewer.jsx                    # Syntax-aware file & patch inspector
    |   |-- RightTeamSidebar.jsx              # Active agent roster & model assignment
    |   |-- RightInspectorDrawer.jsx          # Agent output log & diff review drawer
    |   |-- BottomTerminalDrawer.jsx          # Single-shot build/test output console
    |   |-- Header.jsx                        # Connection health & provider quota indicator
    |   `-- SettingsModal.jsx                 # Client-side API key vault configuration
    `-- services/
        |-- gemini.js                         # Google Gemini API client & context formatter
        |-- groq.js                           # Groq Llama inference client for low-latency tasks
        |-- bridgeClient.js                   # HTTP client communicating with Python bridge
        |-- keyring.js                        # Scoped client-side credential manager
        `-- storage.js                        # Persistent session & task-state store
```

---

## 5. Key Engineering Guardrails

1. **Zero-Secret Target Isolation:** Provider keys entered into `SettingsModal.jsx` are persisted locally via `keyring.js` in browser storage (or read from untracked `.env.local` during local dev) and are never forwarded to `bridge_runner.py` or written into target git repositories.
2. **Provider Failover Preservation:** When `gemini.js` encounters HTTP `429` rate limits during long codebase inspections, `storage.js` snapshots the current task state and automatically re-routes subsequent reasoning steps through `groq.js` without losing context.
3. **16 GB RAM Anti-Hang Execution Discipline:** The Python bridge is designed around bounded, non-interactive single-shot verification commands (`npm run build`, `pytest`, `gradlew.bat assembleDebug --no-daemon`) rather than spawning persistent background watch servers (`npm run dev`, `vite watch`) that lock terminals and consume swap memory.

---

## 6. Local Setup & Execution

### Prerequisites

- **Node.js** `>= 18.x` and `npm`
- **Python** `>= 3.10` (for the local filesystem and command bridge)
- Free-tier or standard API keys for **Google Gemini** (Google AI Studio) and/or **Groq**

### Step 1: Configure Environment

```bash
git clone https://github.com/MrHouse111/ai-office-multi-agent-orchestrator.git
cd ai-office-multi-agent-orchestrator
cp .env.example .env
npm install
```

*(Alternatively, leave `.env` blank and enter your Gemini / Groq keys directly inside the in-app **Settings Vault** UI, which stores them exclusively in local client storage.)*

### Step 2: Start the Python Local Bridge

```bash
python custom_office_server.py
```

### Step 3: Build or Launch the Workspace UI

For a production static bundle check:

```bash
npm run build
```

For interactive local workstation or mobile Wi-Fi LAN usage:

```bash
npm run dev
```

 Vite exposes the workspace on `http://localhost:5173` (and on your local network interface `http://192.168.x.x:5173` when accessed from an Android/iOS device on the same LAN).

---

## Author

**Dusan Balesevic**  
AI & Security Systems Engineer (Developer & Security Handle: `Mark House` / `@MrHouse111`)  
- Portfolio: [https://dusan-balesevic.vercel.app](https://dusan-balesevic.vercel.app)  
- Contact: [dusanbalesevic7@gmail.com](mailto:dusanbalesevic7@gmail.com)
