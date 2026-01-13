# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Placeholder image generator with two interfaces:
- **CLI** (`src/cli.ts`) - Command-line tool using Commander
- **MCP Server** (`src/mcp.ts`) - Model Context Protocol server exposing two tools

## Commands

```bash
# Install dependencies
bun install

# Run CLI
bun run src/cli.ts 800x600 -o output.png

# Run MCP server
bun run mcp

# Type check
bun run --bun tsc --noEmit

# Docker build
docker build -t placeholder-image-mcp .
```

## Architecture

```
src/
├── lib.ts   # Core logic: generatePlaceholder(), utilities, constants
├── cli.ts   # CLI entry point (Commander)
└── mcp.ts   # MCP server with two tools
```

### Key Components

- **lib.ts**: Pure functions for image generation using `@napi-rs/canvas`. Exports `generatePlaceholder(options)` which returns a `Buffer`. All defaults and constants are centralized in `DEFAULTS` and `OPACITY` objects.

- **mcp.ts**: Exposes two MCP tools:
  - `generate_placeholder` - Returns base64 encoded image
  - `save_placeholder` - Saves image to file path

### Image Generation Flow

`PlaceholderOptions` → `generatePlaceholder()` → Canvas drawing (background → icon/text → cross pattern → border) → Buffer export

## Bun Runtime

Use Bun instead of Node.js for all operations. Bun automatically loads `.env` files.
