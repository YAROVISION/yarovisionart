# YV Art Routes, Settings & Operational Reference

## Top-Level UI Routes

| Route | Purpose |
| --- | --- |
| `/app/projects` | Project Lobby (create, import, open, manage deleted projects) |
| `/app/assets` | Global Asset Library |
| `/app/docs` | Built-in Documentation (Ukrainian & English, `?doc=<slug>`) |
| `/app/settings` | System Settings (`?section=<section>`) |
| `/app/projects/:projectName/...` | Project Workspace (`script`, `assets`, `shots`, `edit`, `settings`) |

## System Settings Sections (`?section=...`)

- `providers` — Unified media/text/audio provider keys and model enablement
- `default-models` — Default models across modalities
- `endpoints` — Custom HTTP endpoints and ComfyUI workflow bindings
- `media-storage` — Local vs. object storage configuration
- `asset-library` — Global asset library and provider asset link settings
- `arcreel-agent` — Embedded YV Art Agent, Harnesses, and CLI paths
- `mcp-servers` — Third-party MCP server registry
- `agent-memory` — Dual-scope LLM Wiki memory (global + project)
- `external-agent` — Guide and prompt for connecting external agents via MCP
- `access-tokens` — API keys for external automation and remote MCP
- `market` — Market sources, browsing, installation, and updates
- `usage` — Usage records, token/cost breakdown, and active sessions
- `general` — General application preferences (theme, language)
- `prompt-templates` — System prompt templates and language rules
- `about` — Current version and diagnostics bundle download

## Jianying Draft Export Checklist

1. Open the episode's **Edit** view and build/verify the timeline.
2. Trigger **Export → Jianying Draft**, specify local draft directory path / Jianying version if prompted, and download the ZIP.
3. Extract the archive into Jianying's local drafts directory and open it in Jianying.
