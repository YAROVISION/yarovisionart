---
name: operate-yv-art
description: Operate, configure, and drive the YV Art AI video production platform (UI, workflows, providers, agents, ComfyUI, market, asset storage, timeline edit, and export). Use when an AI agent needs to control or guide users through YV Art.
---

# Operating YV Art

YV Art is a self-hosted AI video creation workspace that turns novels, finished screenplays, or product materials into short videos with consistent characters, controllable production stages, and transparent cost tracking.

For exact UI routes, settings sections, and recovery rules, see [references/routes-and-settings.md](references/routes-and-settings.md).

## 1. Core Architecture & Entry Points

- **Default ports**: Frontend `http://localhost:5173`, Backend API `http://127.0.0.1:1241`, Health check `GET /health`.
- **Entry flow**: Opens in the Project Lobby (`/app/projects`). Opening an existing project returns to the last viewed episode.
- **Built-in documentation**: Available inside the app at `/app/docs` (both Ukrainian and English).

## 2. Initial Setup & Configuration Order

Before running generation or launching the embedded YV Art Agent, ensure the following are configured under **Settings** (`/app/settings`):

1. **Providers & Models (`section=providers`, `section=default-models`)**:
   - Configure unified provider API keys (text, image, video, audio/TTS) and enable the required models.
   - Set workspace default models.
   - Validate connectivity and test a sample before batch runs (`Settings → Providers & Models` supports per-model connectivity testing and cost confirmation).
2. **Embedded Agent & Harnesses (`section=arcreel-agent`, `section=mcp-servers`, `section=agent-memory`)**:
   - YV Art routes text models across four Harness drivers:
     - **Anthropic Messages** → `claude_code` (overrideable to `pi`)
     - **OpenAI Responses** → `codex` (overrideable to `pi`)
     - **OpenAI Chat Completions / Gemini** → `pi`
     - **OAuth / Custom Local ACP** → `claude_code`, `codex`, `antigravity`, or `acp`
   - Permission modes in the chat composer: `approval-required` < `auto-accept-edits` < `auto` (default) < `full-access`.
   - External agents can connect via remote MCP and API keys configured under `section=external-agent` and `section=access-tokens`.
3. **Media & Asset Storage (`section=media-storage`, `section=asset-library`)**:
   - By default, assets and databases live locally under `PROJECT_ROOT/projects` (or `ARCREEL_DATA_DIR`).
   - Optionally configure S3-compatible object storage for relaying/storing generated images and linking provider asset libraries.

## 3. Project Creation & Workflow Selection

When creating a project, choose two **fixed** dimensions upfront (they cannot be changed after creation):

| Goal | Content Mode | Generation Route |
| --- | --- | --- |
| Novel recap or narration-led video | `Narration/Commentary` | `Storyboard to Video` (verify each frame) |
| Continuous plot, dialogue, or screenplay | `Drama` | `Storyboard to Video` (first-frame control) or `Reference to Video` (send character/asset sheets directly) |
| Product demo or target-duration promo | `Ad` | Choose based on model-supported reference inputs; test product fidelity first |
| Batch-designing multiple shots in sequence | `Narration` or `Drama` | `Storyboard to Video` with Grid composite |

### Standard Episode Production Loop

1. **Source & Script (`Script`)**: Add source text (novel, screenplay, or brief) and save. Generate or manually author episodes and shots.
2. **Assets & Characters (`Assets`)**: Create/generate character, scene, and prop sheets; save reusable assets to the **Global Asset Library** (`/app/assets`).
3. **Storyboards & Video (`Shots`)**: Author prompts, attach `@`-referenced assets, generate storyboard frames, and submit video generation tasks.
   - Even without a video model, storyboard images alone can be assembled into an image archive, storyboard PDF, or animatic MP4.
4. **Timeline & Export (`Edit`)**: Build the edit timeline from the script, review clips/narration/subtitles, and export final video or **Jianying Draft** ZIP packages.

## 4. Extending Capabilities

- **Custom Endpoints & ComfyUI (`section=endpoints`)**: Import ComfyUI API-format workflows (`Export (API)`), bind semantic nodes (`prompt`, `image`, `frames`, `fps`, `width`, `height`, `seed`), preview the rewritten graph without sending bytes, then run a trial generation.
- **Market (`section=market`)**: Add market sources, browse and install declarative endpoint adapters, provider definitions, or presets.

## 5. Safety, Trash & Cost Controls

- **Non-destructive deletion**: Deleting files, episodes, assets, storyboards, video units, or timelines moves them to **Project Trash** (`Project Settings → Files`), where they can be restored.
- **Active generation guard**: Do not delete targets while generation tasks are running; if a target is deleted mid-task, outputs are routed to Project Trash.
- **Cost & Usage (`section=usage`)**: Track token and media generation costs per project and session; cancel in-flight tasks cleanly rather than resubmitting duplicates.
- **Multi-instance rule**: Never run two backend instances against the same `ARCREEL_DATA_DIR` / SQLite file simultaneously.
