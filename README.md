# Placeholder Image MCP

Generate placeholder images via CLI or MCP (Model Context Protocol) server.

## Installation

```bash
bun install
```

## Usage

### CLI

```bash
# Basic usage
bun run src/cli.ts 800x600 -o output.png

# With options
bun run src/cli.ts 1920x1080 -b "#3498db" -t "Hero Image" --no-cross -o hero.png

# All options
bun run src/cli.ts <WIDTHxHEIGHT> [options]
  -b, --background <color>   Background hex color (default: #cccccc)
  -c, --color <color>        Text color (auto-contrast if omitted)
  -t, --text <text>          Custom text (shows icon if omitted)
  -s, --font-size <size>     Font size in pixels (default: 24)
  -p, --border-padding <n>   Border padding (default: 0, disabled)
  -w, --border-width <n>     Border width (default: 1)
  --no-cross                 Disable X cross pattern
  --no-icon                  Show text instead of icon
  --icon-size <size>         Icon size (auto-calculated if omitted)
  -o, --output <path>        Output path (default: ./placeholder.png)
  -f, --format <fmt>         Format: png, jpeg, webp (default: png)
```

### MCP Server

Start the server:

```bash
bun run mcp
```

#### Tools

| Tool | Description |
|------|-------------|
| `generate_placeholder` | Returns base64 encoded image |
| `save_placeholder` | Saves image to specified file path |

## MCP Installation

### Claude Code (CLI)

Add the MCP server using the `claude mcp add` command:

```bash
# Add with bun (recommended)
claude mcp add placeholder-image -- bun run /path/to/mcp-image-placeholer/src/mcp.ts

# Or with Docker
claude mcp add placeholder-image -- docker run -i --rm placeholder-image-mcp
```

To enable file saving with Docker, mount a volume:

```bash
claude mcp add placeholder-image -- docker run -i --rm -v /your/output/dir:/output placeholder-image-mcp
```

Verify the server was added:

```bash
claude mcp list
```

Remove the server if needed:

```bash
claude mcp remove placeholder-image
```

### Claude Desktop

Add to `~/.config/claude/claude_desktop_config.json` (Linux) or `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS):

```json
{
  "mcpServers": {
    "placeholder-image": {
      "command": "bun",
      "args": ["run", "/path/to/mcp-image-placeholer/src/mcp.ts"]
    }
  }
}
```

### Docker

#### Build

```bash
docker build -t placeholder-image-mcp .
```

#### Run

```bash
docker run -i placeholder-image-mcp
```

#### Claude Desktop with Docker

```json
{
  "mcpServers": {
    "placeholder-image": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "placeholder-image-mcp"]
    }
  }
}
```

#### With Volume Mount (for save_placeholder)

```json
{
  "mcpServers": {
    "placeholder-image": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "-v", "/your/output/dir:/output", "placeholder-image-mcp"]
    }
  }
}
```

Then use `/output/image.png` as the output path.

## Example MCP Requests

```json
// generate_placeholder - returns base64
{
  "width": 800,
  "height": 600,
  "background": "#3498db"
}

// save_placeholder - saves to file
{
  "width": 1920,
  "height": 1080,
  "outputPath": "./images/hero.png",
  "showCross": false
}
```

## License

MIT
