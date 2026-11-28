# Fullsend

<p><img src="fullsend%20header.jpg" alt="Fullsend" width="100%" style="border-radius: 16px;" /></p>

Fullsend is an end-to-end messaging and communication platform built as a high-performance TypeScript monorepo. It powers instant message dispatch (starting with Telegram) across multiple interfaces: a developer-friendly command-line tool, a local Model Context Protocol (MCP) server for AI coding assistants, and an OAuth-secured remote MCP server powered by Hono and Clerk.

<p>
  <a href="https://bun.sh/"><img alt="Bun" src="https://img.shields.io/badge/Bun-1.3+-000000?style=for-the-badge&logo=bun&logoColor=white" /></a>
  <a href="https://www.typescriptlang.org/"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript&logoColor=white" /></a>
  <a href="https://modelcontextprotocol.io/"><img alt="Model Context Protocol" src="https://img.shields.io/badge/MCP-Protocol-4B32C3?style=for-the-badge&logo=anthropic&logoColor=white" /></a>
  <a href="https://hono.dev/"><img alt="Hono" src="https://img.shields.io/badge/Hono-4.x-E36002?style=for-the-badge&logo=hono&logoColor=white" /></a>
  <a href="https://clerk.com/"><img alt="Clerk" src="https://img.shields.io/badge/Clerk-Auth-6C47FF?style=for-the-badge&logo=clerk&logoColor=white" /></a>
  <a href="https://zod.dev/"><img alt="Zod" src="https://img.shields.io/badge/Zod-Validation-3E67B1?style=for-the-badge&logo=zod&logoColor=white" /></a>
  <a href="https://core.telegram.org/bots/api"><img alt="Telegram Bot API" src="https://img.shields.io/badge/Telegram-Bot%20API-24A1DE?style=for-the-badge&logo=telegram&logoColor=white" /></a>
  <a href="https://oxc.rs/"><img alt="Oxc" src="https://img.shields.io/badge/Oxc-Oxlint%20%26%20Oxfmt-orange?style=for-the-badge" /></a>
</p>

---

## Architecture & Monorepo Structure

The CLI, core, and local MCP packages are managed with **Bun Workspaces**. The remote MCP app is a separate Vercel-compatible deployment with its own package manifest and lockfile:

```text
mcp/
├── apps/
│   └── remote-mcp/          # Remote HTTP/SSE MCP server with Clerk OAuth authentication
├── packages/
│   ├── core/                # Shared domain logic, Zod validation schemas & Telegram API calls
│   ├── cli/                 # Command-line utility (Commander.js) for terminal workflows
│   └── local-mcp/           # Stdio-based MCP server for local AI assistant integration
├── package.json             # Root workspace orchestration scripts
└── tsconfig.json            # Shared TypeScript compiler settings
```

| Package / App        | Published npm package                                                   | Description                                                             |
| :------------------- | :---------------------------------------------------------------------- | :---------------------------------------------------------------------- |
| `packages/core`      | [`@stv-madlabs/fullsend-core`](https://www.npmjs.com/package/@stv-madlabs/fullsend-core) | Shared validation schemas, type definitions, and API clients.           |
| `packages/cli`       | [`@stv-madlabs/fullsend`](https://www.npmjs.com/package/@stv-madlabs/fullsend) | CLI binary (`fullsend`) for sending messages and saving credentials.    |
| `packages/local-mcp` | [`@stv-madlabs/fullsend-mcp`](https://www.npmjs.com/package/@stv-madlabs/fullsend-mcp) | Local stdio Model Context Protocol (MCP) server for desktop AI tools.   |
| `apps/remote-mcp`    | `fullsend-remote-mcp`                                                     | Vercel-compatible remote MCP handler secured with Clerk Bearer tokens.  |

---

## Features

- **Multi-Modal MCP Support**: Run locally via standard input/output (`stdio`) or deploy as a cloud-hosted HTTP streamable server.
- **Enterprise-Grade Authentication**: Clerk-backed OAuth protected resource metadata and token validation on the remote server.
- **Strict Type Safety**: All inputs, API payloads, and outputs are strictly validated at runtime with Zod schemas.
- **Unified Core**: A single shared core ensures identical validation and API execution across CLI, local MCP, and remote MCP.
- **Blazing Fast Tooling**: Powered by Bun runtime, `tsdown` bundler, and Oxc (`oxlint` and `oxfmt`) for near-instant formatting and linting.

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) (v1.3.0 or higher recommended)
- A [Telegram Bot Token](https://core.telegram.org/bots#how-do-i-create-a-bot) from [@BotFather](https://t.me/botfather)
- _(Optional for remote MCP)_ A [Clerk](https://clerk.com/) application account

### Installation

Clone the repository and install all workspace dependencies:

```bash
bun install
```

### Environment Variables

Create a `.env` file in the repository root:

```env
# Required for Telegram operations
TELEGRAM_BOT_TOKEN="your_telegram_bot_token"

# Required by the remote MCP deployment
CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
```

---

## Usage Guide

### 1. Command-Line Interface (`@stv-madlabs/fullsend`)

The CLI allows direct interaction from your terminal.

#### Initialize Bot Credentials

Securely stores the bot token in `~/.config/fullsend/config.json` (chmod `0600`):

```bash
# In local development
bun run dev:cli init --telegram-bot-token "<BOT_TOKEN>"

# Or using the installed/published CLI
fullsend init --telegram-bot-token "<BOT_TOKEN>"
```

#### Send a Message

```bash
# In local development
bun run dev:cli telegram "<CHAT_ID>" "Hello from the Fullsend CLI!"

# Or using the installed/published CLI
fullsend telegram "<CHAT_ID>" "Hello from the Fullsend CLI!"
```

---

### 2. Local MCP Server (`@stv-madlabs/fullsend-mcp`)

The local MCP server exposes a `telegram` tool to Model Context Protocol clients (such as Claude Desktop, Cursor, Antigravity, or VS Code).

#### Tool Definition

- **Tool Name**: `telegram`
- **Parameters**:
  - `chatId` (string, required): Telegram chat or user ID.
  - `message` (string, required): Text content to send.

#### Running in Development

```bash
bun run dev:mcp-local
```

#### Configuring in MCP Clients

Add the server to your client's MCP configuration file (e.g. `mcp.json` or `claude_desktop_config.json`):

**Using Bun (recommended for local development):**

```json
{
  "mcpServers": {
    "fullsend": {
      "command": "bun",
      "args": ["packages/local-mcp/src/index.ts"],
      "env": {
        "TELEGRAM_BOT_TOKEN": "your_bot_token_here"
      }
    }
  }
}
```

**Using the published package with `bunx`:**

```json
{
  "mcpServers": {
    "fullsend": {
      "command": "bunx",
      "args": ["@stv-madlabs/fullsend-mcp"],
      "env": {
        "TELEGRAM_BOT_TOKEN": "your_bot_token_here"
      }
    }
  }
}
```

---

### 3. Remote MCP Server (`apps/remote-mcp`)

The remote server exports a Vercel-compatible handler built with Hono and the Web Standards Streamable HTTP transport. Deploy the `apps/remote-mcp` application with a host that supports the `@hono/vercel` adapter, and configure `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in that deployment. The handler uses forwarded protocol and host headers when constructing OAuth metadata URLs, so those headers should be preserved by the hosting proxy.

#### Endpoints

- `GET /.well-known/oauth-protected-resource/:botToken/mcp`: Returns Clerk OAuth protected resource metadata.
- `POST /:botToken/mcp`: Streamable MCP endpoint. Requires a valid Clerk `Bearer <token>` authorization header.

---

## Development Scripts

The root `package.json` contains unified commands for the workspace packages:

### Development & Execution

```bash
bun run dev:cli         # Run CLI development entrypoint
bun run dev:mcp-local   # Run local MCP server development entrypoint
```

### Code Quality & Testing

```bash
bun run typecheck       # Run TypeScript checks across all packages
bun run lint            # Run Oxlint with zero-warning tolerance
bun run lint:fix        # Automatically fix lint issues
bun run format          # Format codebase using Oxfmt
bun run format:check    # Verify formatting without writing
```

### Builds & Packaging

```bash
bun run build:core      # Build @stv-madlabs/fullsend-core
bun run build:cli       # Build @stv-madlabs/fullsend CLI
bun run build:mcp       # Build @stv-madlabs/fullsend-mcp server

# Dry-run packaging with workspace resolution
bun run release:pack:core
bun run release:pack:cli
bun run release:pack:mcp
```

---

## License

Private & Proprietary. All rights reserved.
