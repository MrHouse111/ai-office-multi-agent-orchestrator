# Agent Role Onboarding & Workspace Isolation Protocol

**Version:** 4.1  
**Scope:** Standardized procedure for registering new specialized engineering agents inside the local-first AI Office orchestrator.

---

## 1. Core Principles

1. **Concise Role Constraints:** Every `persona.md` and role definition must specify deterministic file boundaries, verification commands, and output schemas without verbose filler.
2. **Scoped Context Gathering:** Task creators collect exact target file paths, runtime constraints, and acceptance tests prior to dispatching execution runs.
3. **Client-Side Credential Isolation:** New agents inherit active inference routing from `src/services/keyring.js` without writing API keys to disk.
4. **Independent Process Buffers:** Each agent role logs output into its own isolated stream (`bridge/agent_logs/<agent_id>.log`) to prevent cross-task race conditions.

---

## 2. Registration Lifecycle

### Phase A: Capability Definition
Define the role's primary toolchain (`Android/Gradle`, `Next.js/Web`, `Python CAD`, or `Security/QA`), permitted filesystem scope, and single-shot verification command.

### Phase B: Directory Structure
```text
agents/<agent_id>/
|-- identity.json         # UUID, role title, preferred LLM provider, manual-mode flag
|-- persona.md            # System instructions and operational guardrails
`-- memory/               # Untracked local working state (excluded from public git)
```

### Phase C: Registry Binding
1. Register the role entry in `agents/registry.json`.
2. Bind UI dispatch metadata in `src/agents/index.js`.
