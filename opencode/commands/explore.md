---
description: Explore and understand codebases using SocratiCode semantic search, dependency graphs, and context artifacts
---

Use SocratiCode MCP tools to explore the codebase for: $ARGUMENTS

Follow this workflow — **search before reading**:

## 1. Start with `codebase_search`

Hybrid semantic + keyword search (vector + BM25, RRF-fused) in a single call.

- Broad queries for orientation: "how is authentication handled", "database connection setup"
- Precise queries for symbol lookup: exact function names, constants, type names
- Use `fileFilter` to narrow to a specific file path, `languageFilter` for a specific language
- **Use grep instead** when you already know the exact string or regex pattern

## 2. Follow the graph before following imports

Use `codebase_graph_query` to see what a file imports and what depends on it **before** reading it.

- `codebase_graph_query` — imports and dependents for any file
- `codebase_graph_stats` — architecture overview: files, edges, most connected, language breakdown
- `codebase_graph_circular` — find circular dependencies (check when debugging unexpected behavior)
- `codebase_graph_visualize` — Mermaid diagram, circular deps highlighted in red

## 3. Read files only after narrowing via search

Once search results point to 1–3 files, read only relevant sections. Never open a file just to check if it's relevant.

## 4. Leverage context artifacts for non-code knowledge

- `codebase_context` — list available artifacts (schemas, API specs, infra configs, architecture docs)
- `codebase_context_search` — semantic search across all artifacts

Run `codebase_context` early to see what's available. Use before asking about database structure or API contracts.

## 5. Check status if something seems wrong

- `codebase_status` — index status, progress, watcher state, graph status
- If search returns no results: project may not be indexed — run `codebase_index`

## Quick Reference

| Goal | Tool |
|------|------|
| Where does a feature live / what does X do | `codebase_search` (broad query) |
| Find a specific function, constant, or type | `codebase_search` (exact name) or grep |
| Find exact error messages, log strings, regex | grep / ripgrep |
| See what a file imports or what depends on it | `codebase_graph_query` |
| Architecture overview | `codebase_graph_stats` |
| Spot circular dependencies | `codebase_graph_circular` |
| Visualize module structure | `codebase_graph_visualize` |
| Verify index is up to date | `codebase_status` |
| Discover available schemas, specs, configs | `codebase_context` |
| Find database tables, API endpoints, infra | `codebase_context_search` |
| Quick overview of all tools | `codebase_about` |
