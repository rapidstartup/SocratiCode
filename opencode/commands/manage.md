---
description: Set up, index, and manage SocratiCode codebase indexing, file watching, code graphs, and context artifacts
---

Manage SocratiCode for this project: $ARGUMENTS

## First-Time Setup

1. **Check infrastructure**: `codebase_health` — verifies Docker, Qdrant, Ollama/embedding provider
2. **Start indexing**: `codebase_index` — runs in background, returns immediately
3. **Poll progress**: `codebase_status` — call every ~60 seconds until 100% complete (also keeps MCP connection alive)
4. **Done**: Graph auto-builds after indexing. File watcher auto-starts.

On first use, SocratiCode automatically pulls Docker images, starts containers, and downloads the embedding model (~5 min one-time setup).

## Incremental Updates & File Watching

The file watcher keeps the index automatically updated (auto-starts after indexing).

- `codebase_watch { action: "start" }` — start the watcher (runs catch-up update first)
- `codebase_watch { action: "stop" }` — stop the watcher
- `codebase_watch { action: "status" }` — list watched projects
- `codebase_update` — manual incremental update (only changed files). Usually not needed if watcher is active.

## Managing Indexes

- `codebase_stop` — gracefully pause in-progress indexing. All progress preserved. Resume with `codebase_index`.
- `codebase_remove` — delete entire index (destructive)
- `codebase_list_projects` — list all indexed projects with metadata, graph info, and artifact status

## Managing the Code Graph

The dependency graph is auto-built after indexing. Manual management is rarely needed.

- `codebase_graph_build` — manually rebuild (background, async). Poll with `codebase_graph_status`.
- `codebase_graph_remove` — delete graph (auto-rebuilds on next `codebase_index`)
- `codebase_graph_status` — check build progress or graph readiness

## Context Artifacts Setup

To index non-code knowledge, create `.socraticodecontextartifacts.json` in the project root:

```json
{
  "artifacts": [
    {
      "name": "database-schema",
      "path": "./docs/schema.sql",
      "description": "PostgreSQL schema — all tables, indexes, constraints, foreign keys."
    }
  ]
}
```

Supported types: SQL schemas, OpenAPI/Protobuf specs, Terraform/CloudFormation configs, Kubernetes manifests, architecture docs, any text-based file or directory.

- `codebase_context_index` — manually index/re-index all artifacts
- `codebase_context_remove` — remove all indexed artifacts

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Docker not available | Install Docker Desktop, ensure it's running |
| Slow indexing on macOS/Windows | Docker can't use GPU. Install native Ollama for Metal/CUDA. Or use cloud embeddings. |
| Want cloud embeddings | Set `EMBEDDING_PROVIDER=openai` + `OPENAI_API_KEY`, or `EMBEDDING_PROVIDER=google` + `GOOGLE_API_KEY` |
| Search returns no results | `codebase_status` — may not be indexed. Run `codebase_index`. |
| Stale results | Check watcher (`codebase_status`). Run `codebase_update` or `codebase_watch { action: "start" }`. |
| Indexing was interrupted | Run `codebase_index` again — resumes from last checkpoint automatically. |

## Key Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `QDRANT_MODE` | `managed` | `managed` (Docker) or `external` (remote/cloud Qdrant) |
| `QDRANT_URL` | — | Full URL for remote Qdrant |
| `QDRANT_API_KEY` | — | API key for remote Qdrant |
| `EMBEDDING_PROVIDER` | `ollama` | `ollama`, `openai`, or `google` |
| `OPENAI_API_KEY` | — | Required when `EMBEDDING_PROVIDER=openai` |
| `GOOGLE_API_KEY` | — | Required when `EMBEDDING_PROVIDER=google` |
| `OLLAMA_MODE` | `auto` | `auto` (detect native, fallback Docker), `docker`, `external` |
| `EMBEDDING_MODEL` | `nomic-embed-text` | Model name (provider-specific) |
| `SEARCH_DEFAULT_LIMIT` | `10` | Default result limit for codebase_search (1-50) |
| `SEARCH_MIN_SCORE` | `0.10` | Default minimum RRF score threshold (0-1) |
| `MAX_FILE_SIZE_MB` | `5` | Maximum file size for indexing in MB |
| `EXTRA_EXTENSIONS` | — | Additional file extensions to index (e.g. `.tpl,.blade,.hbs`) |
