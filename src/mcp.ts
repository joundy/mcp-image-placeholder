#!/usr/bin/env bun

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { mkdirSync, existsSync } from "fs";
import { generatePlaceholder, validateSize, getMimeType, DEFAULTS } from "./lib";

const server = new Server(
  {
    name: "placeholder-image",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Common schema properties for placeholder options
const placeholderProperties = {
  width: {
    type: "number",
    description: `Image width in pixels (${DEFAULTS.MIN_SIZE}-${DEFAULTS.MAX_SIZE})`,
  },
  height: {
    type: "number",
    description: `Image height in pixels (${DEFAULTS.MIN_SIZE}-${DEFAULTS.MAX_SIZE})`,
  },
  background: {
    type: "string",
    description: `Background hex color (default: ${DEFAULTS.BACKGROUND})`,
  },
  textColor: {
    type: "string",
    description: "Text/icon hex color (auto-contrast if not specified)",
  },
  text: {
    type: "string",
    description: "Custom text to display (shows icon if not specified)",
  },
  fontSize: {
    type: "number",
    description: `Font size in pixels (default: ${DEFAULTS.FONT_SIZE})`,
  },
  showCross: {
    type: "boolean",
    description: `Show X cross pattern (default: ${DEFAULTS.SHOW_CROSS})`,
  },
  showIcon: {
    type: "boolean",
    description: `Show image placeholder icon (default: ${DEFAULTS.SHOW_ICON})`,
  },
  iconSize: {
    type: "number",
    description: "Icon size in pixels (auto-calculated if not specified)",
  },
  borderPadding: {
    type: "number",
    description: `Border padding from edge, 0 to disable (default: ${DEFAULTS.BORDER_PADDING})`,
  },
  borderWidth: {
    type: "number",
    description: `Border width in pixels (default: ${DEFAULTS.BORDER_WIDTH})`,
  },
  format: {
    type: "string",
    enum: ["png", "jpeg", "webp"],
    description: `Image format (default: ${DEFAULTS.FORMAT})`,
  },
};

// Type for placeholder arguments
interface PlaceholderArgs {
  width: number;
  height: number;
  background?: string;
  textColor?: string;
  text?: string;
  fontSize?: number;
  showCross?: boolean;
  showIcon?: boolean;
  iconSize?: number;
  borderPadding?: number;
  borderWidth?: number;
  format?: "png" | "jpeg" | "webp";
}

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "generate_placeholder",
        description: "Generate a placeholder image and return it as base64 encoded data.",
        inputSchema: {
          type: "object",
          properties: placeholderProperties,
          required: ["width", "height"],
        },
      },
      {
        name: "save_placeholder",
        description: "Generate a placeholder image and save it to a specified file path.",
        inputSchema: {
          type: "object",
          properties: {
            ...placeholderProperties,
            outputPath: {
              type: "string",
              description: "File path to save the image (e.g., ./images/placeholder.png)",
            },
          },
          required: ["width", "height", "outputPath"],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "generate_placeholder") {
    return handleGeneratePlaceholder(args as unknown as PlaceholderArgs);
  }

  if (name === "save_placeholder") {
    return handleSavePlaceholder(args as unknown as PlaceholderArgs & { outputPath: string });
  }

  throw new Error(`Unknown tool: ${name}`);
});

// Handler for generate_placeholder (returns base64)
async function handleGeneratePlaceholder(args: PlaceholderArgs) {
  const validation = validateSize(args.width, args.height);
  if (!validation.valid) {
    return {
      content: [{ type: "text", text: `Error: ${validation.error}` }],
      isError: true,
    };
  }

  try {
    const buffer = generatePlaceholder(args);
    const base64 = buffer.toString("base64");
    const format = args.format || DEFAULTS.FORMAT;
    const mimeType = getMimeType(format);

    return {
      content: [
        {
          type: "image",
          data: base64,
          mimeType,
        },
        {
          type: "text",
          text: `Generated ${args.width}x${args.height} placeholder image (${format.toUpperCase()})`,
        },
      ],
    };
  } catch (error) {
    return {
      content: [{ type: "text", text: `Error: ${(error as Error).message}` }],
      isError: true,
    };
  }
}

// Handler for save_placeholder (saves to file)
async function handleSavePlaceholder(args: PlaceholderArgs & { outputPath: string }) {
  const validation = validateSize(args.width, args.height);
  if (!validation.valid) {
    return {
      content: [{ type: "text", text: `Error: ${validation.error}` }],
      isError: true,
    };
  }

  try {
    // Determine format from output path if not specified
    let format = args.format;
    if (!format) {
      const ext = args.outputPath.toLowerCase().split('.').pop();
      if (ext === 'jpg' || ext === 'jpeg') format = 'jpeg';
      else if (ext === 'webp') format = 'webp';
      else format = 'png';
    }

    const buffer = generatePlaceholder({ ...args, format });

    // Resolve and ensure directory exists
    const absolutePath = resolve(args.outputPath);
    const dir = dirname(absolutePath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }

    writeFileSync(absolutePath, buffer);

    return {
      content: [
        {
          type: "text",
          text: `Saved ${args.width}x${args.height} placeholder image to: ${absolutePath}`,
        },
      ],
    };
  } catch (error) {
    return {
      content: [{ type: "text", text: `Error: ${(error as Error).message}` }],
      isError: true,
    };
  }
}

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Placeholder Image MCP server running on stdio");
}

main().catch(console.error);
