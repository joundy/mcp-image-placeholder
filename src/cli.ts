#!/usr/bin/env bun

import { program } from "commander";
import { writeFileSync } from "fs";
import { resolve } from "path";
import { generatePlaceholder, parseSize, validateSize, DEFAULTS } from "./lib";

program
  .name("placeholder")
  .description("Generate placeholder images with customizable options")
  .version("1.0.0")
  .argument("<size>", 'Image size in WIDTHxHEIGHT format (e.g., "100x100", "1920x1080")')
  .option("-b, --background <color>", "Background color (hex)", DEFAULTS.BACKGROUND)
  .option("-c, --color <color>", "Text color (hex, auto if not specified)")
  .option("-t, --text <text>", "Custom text to display")
  .option("-s, --font-size <size>", "Font size in pixels", String(DEFAULTS.FONT_SIZE))
  .option("-p, --border-padding <size>", "Border padding from edge (0 to disable)", String(DEFAULTS.BORDER_PADDING))
  .option("-w, --border-width <size>", "Border width in pixels", String(DEFAULTS.BORDER_WIDTH))
  .option("--no-cross", "Disable X cross pattern")
  .option("--no-icon", "Show text instead of icon")
  .option("--icon-size <size>", "Icon size in pixels (auto if not specified)")
  .option("-o, --output <path>", "Output file path", "./placeholder.png")
  .option("-f, --format <format>", "Image format: png, jpeg, webp", DEFAULTS.FORMAT)
  .action((size: string, opts) => {
    try {
      const { width, height } = parseSize(size);
      const validation = validateSize(width, height);

      if (!validation.valid) {
        console.error(`Error: ${validation.error}`);
        process.exit(1);
      }

      const format = opts.format.toLowerCase() as "png" | "jpeg" | "webp";
      if (!["png", "jpeg", "webp"].includes(format)) {
        console.error("Error: Format must be png, jpeg, or webp");
        process.exit(1);
      }

      // Determine output path with correct extension
      let outputPath = opts.output;
      const ext = `.${format === "jpeg" ? "jpg" : format}`;
      if (!outputPath.toLowerCase().endsWith(ext) && !outputPath.toLowerCase().endsWith(".jpeg")) {
        outputPath = outputPath.replace(/\.[^.]+$/, "") + ext;
      }

      const buffer = generatePlaceholder({
        width,
        height,
        background: opts.background,
        textColor: opts.color,
        text: opts.text,
        fontSize: parseInt(opts.fontSize, 10),
        borderPadding: parseInt(opts.borderPadding, 10),
        borderWidth: parseInt(opts.borderWidth, 10),
        showCross: opts.cross !== false,
        showIcon: opts.icon !== false,
        iconSize: opts.iconSize ? parseInt(opts.iconSize, 10) : undefined,
        format,
      });

      const absolutePath = resolve(outputPath);
      writeFileSync(absolutePath, buffer);

      console.log(`Generated ${width}x${height} placeholder -> ${absolutePath}`);
    } catch (error) {
      console.error(`Error: ${(error as Error).message}`);
      process.exit(1);
    }
  });

program.parse();
