# Multi-Agent Routing & Local Bridge Execution Architecture

## Component Flow

1. **Workspace UI (`src/components/IdeWorkspaceLayout.jsx`)**: Dispatches structured engineering tasks with role constraints and file context.
2. **LLM Provider Router (`src/services/gemini.js`, `src/services/groq.js`)**: Selects primary and fallback inference endpoints depending on latency and context window requirements.
3. **Local Python Bridge (`bridge/bridge_runner.py`, `custom_office_server.py`)**: Executes single-shot build and verification commands inside isolated project directories while keeping API credentials strictly in client-side local storage (`keyring.js`).## Provider Failover & Rate-Limit Discipline

When gemini.js encounters HTTP 429 or transient quota limits during multi-step inspection tasks, IdeWorkspaceLayout.jsx preserves task context in storage.js and allows seamless continuation through the secondary groq.js Llama inference pipeline without losing local workspace state.
