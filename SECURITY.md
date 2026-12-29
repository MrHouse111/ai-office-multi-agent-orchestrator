# Security Policy

## Credential Isolation

- Never commit `.env`, `.env.local`, or raw LLM provider keys (`GEMINI_API_KEY`, `GROQ_API_KEY`).
- Provider credentials stay scoped in client-side browser storage (`src/services/keyring.js`) or untracked runtime environment variables.
- The local Python bridge (`custom_office_server.py`, `bridge/bridge_runner.py`) never logs or persists API tokens into target repositories.

## Reporting Issues

To report a security issue privately, contact `dusanbalesevic7@gmail.com` with reproduction steps and affected file paths.