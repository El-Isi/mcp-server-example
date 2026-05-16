# Architecture

## Overview

This MCP server exposes a Tasks management API over the Model Context Protocol,
allowing LLM clients (like Claude Desktop, Claude Code, or custom agents) to
interact with project and task data using natural language.

## Component diagram

```mermaid
graph LR
    Client[Claude Desktop / MCP Inspector]
    Server[MCP Server<br/>Node.js + TypeScript]
    DB[(PostgreSQL<br/>via Docker)]
    Prisma[Prisma ORM]

    Client -- stdio JSON-RPC --> Server
    Server --> Prisma
    Prisma --> DB
```

## MCP primitives exposed

The server demonstrates all three core MCP primitives:

### Tools (actions)

| Tool | Purpose |
| --- | --- |
| `list_tasks` | List tasks with filters by status, priority, project |
| `create_task` | Create a new task under an existing project |
| `update_task` | Update any field of an existing task |
| `delete_task` | Permanently delete a task |
| `search_tasks` | Full-text search across task title and description |

### Resources (read-only context)

| URI | Purpose |
| --- | --- |
| `tasks://projects` | All projects with task counts and status breakdown |
| `tasks://dashboard` | High-level stats: totals by status, priority, overdue count |

### Prompts (reusable templates)

| Prompt | Purpose |
| --- | --- |
| `standup_report` | Generate a daily standup report from current tasks |
| `prioritize_backlog` | Analyze pending tasks and suggest prioritization |

## Data model

```mermaid
erDiagram
    Project ||--o{ Task : has
    Project {
        string id PK
        string name UK
        string description
        datetime createdAt
        datetime updatedAt
    }
    Task {
        string id PK
        string title
        string description
        enum status
        enum priority
        datetime dueDate
        string projectId FK
    }
```

## Transport

The server uses **stdio** transport, which is the standard for local MCP
integrations (Claude Desktop, IDE plugins). The MCP client launches the
server as a child process and communicates via stdin/stdout using
JSON-RPC 2.0.

For remote deployment, the server could be extended with the
`StreamableHTTPServerTransport` to expose over HTTP — but stdio is the
right choice for this example.

## Key design decisions

- **Prisma over raw SQL**: matches my existing NestJS stack and provides
  type-safe queries that align well with MCP's structured outputs.
- **Each tool in its own file**: scales better than a single switch
  statement and makes adding new tools trivial.
- **stdio over HTTP**: stdio is the simplest path for local LLM
  integration. HTTP transport is more useful for remote, multi-tenant
  scenarios.
- **Seeded data on startup**: makes the project demo-ready with a single
  command — no manual data entry needed.
