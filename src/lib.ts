import { createCanvas, type SKRSContext2D } from "@napi-rs/canvas";

// Constants
export const DEFAULTS = {
  BACKGROUND: "#cccccc",
  FONT_SIZE: 24,
  BORDER_PADDING: 0,
  BORDER_WIDTH: 1,
  SHOW_CROSS: true,
  SHOW_ICON: true,
  FORMAT: "png" as const,
  ICON_SCALE: 0.2,
  MIN_ICON_SIZE: 24,
  MIN_SIZE: 10,
  MAX_SIZE: 4096,
};

export const OPACITY = {
  ICON: 0.5,
  TEXT: 0.7,
  CROSS: 0.15,
  BORDER: 0.3,
};

// Types
export interface PlaceholderOptions {
  width: number;
  height: number;
  background?: string;
  textColor?: string;
  text?: string;
  fontSize?: number;
  borderPadding?: number;
  borderWidth?: number;
  showCross?: boolean;
  showIcon?: boolean;
  iconSize?: number;
  format?: "png" | "jpeg" | "webp";
}

// Utility functions
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result || !result[1] || !result[2] || !result[3]) return null;
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

export function getContrastColor(bgColor: string): string {
  const rgb = hexToRgb(bgColor);
  if (!rgb) return "#333333";
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.5 ? "#333333" : "#ffffff";
}

export function calculateIconSize(width: number, height: number): number {
  const minDimension = Math.min(width, height);
  return Math.max(DEFAULTS.MIN_ICON_SIZE, minDimension * DEFAULTS.ICON_SCALE);
}

// Drawing helpers
function drawImageIcon(ctx: SKRSContext2D, x: number, y: number, size: number, color: string): void {
  const scale = size / 24;

  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Rounded rectangle frame
  ctx.beginPath();
  ctx.moveTo(6, 4);
  ctx.lineTo(18, 4);
  ctx.quadraticCurveTo(20, 4, 20, 6);
  ctx.lineTo(20, 18);
  ctx.quadraticCurveTo(20, 20, 18, 20);
  ctx.lineTo(6, 20);
  ctx.quadraticCurveTo(4, 20, 4, 18);
  ctx.lineTo(4, 6);
  ctx.quadraticCurveTo(4, 4, 6, 4);
  ctx.stroke();

  // Sun circle
  ctx.beginPath();
  ctx.arc(9, 9, 2, 0, Math.PI * 2);
  ctx.stroke();

  // Mountain landscape
  ctx.beginPath();
  ctx.moveTo(4, 18);
  ctx.lineTo(8, 14);
  ctx.lineTo(11, 15);
  ctx.lineTo(16, 12);
  ctx.lineTo(20, 14);
  ctx.stroke();

  ctx.restore();
}

function drawCrossPattern(ctx: SKRSContext2D, width: number, height: number, color: string, lineWidth: number): void {
  ctx.globalAlpha = OPACITY.CROSS;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width, height);
  ctx.moveTo(width, 0);
  ctx.lineTo(0, height);
  ctx.stroke();
}

function drawBorder(ctx: SKRSContext2D, width: number, height: number, padding: number, borderWidth: number, color: string): void {
  ctx.globalAlpha = OPACITY.BORDER;
  ctx.strokeStyle = color;
  ctx.lineWidth = borderWidth;
  ctx.strokeRect(padding, padding, width - padding * 2, height - padding * 2);
}

function drawText(ctx: SKRSContext2D, text: string, x: number, y: number, font: string, color: string, alpha = 1): void {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

// Main generator function
export function generatePlaceholder(options: PlaceholderOptions): Buffer {
  const {
    width,
    height,
    background = DEFAULTS.BACKGROUND,
    textColor,
    text,
    fontSize = DEFAULTS.FONT_SIZE,
    borderPadding = DEFAULTS.BORDER_PADDING,
    borderWidth = DEFAULTS.BORDER_WIDTH,
    showCross = DEFAULTS.SHOW_CROSS,
    showIcon = DEFAULTS.SHOW_ICON,
    iconSize,
    format = DEFAULTS.FORMAT,
  } = options;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  const finalTextColor = textColor || getContrastColor(background);
  const finalIconSize = iconSize ?? calculateIconSize(width, height);
  const sizeFontSize = Math.max(10, fontSize * 0.7);
  const sizeText = `${width} \u00d7 ${height}`;
  const centerX = width / 2;
  const centerY = height / 2;

  // Background
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  // Content (icon or text)
  if (showIcon && !text) {
    ctx.globalAlpha = OPACITY.ICON;
    drawImageIcon(ctx, centerX, centerY - sizeFontSize, finalIconSize, finalTextColor);
    drawText(ctx, sizeText, centerX, centerY + finalIconSize / 2, `${sizeFontSize}px sans-serif`, finalTextColor, OPACITY.TEXT);
  } else {
    const mainText = text || "Image Placeholder";
    const lineHeight = fontSize * 1.4;
    drawText(ctx, mainText, centerX, centerY - lineHeight / 2, `bold ${fontSize}px sans-serif`, finalTextColor);
    drawText(ctx, sizeText, centerX, centerY + lineHeight / 2, `${sizeFontSize}px sans-serif`, finalTextColor, OPACITY.TEXT);
  }

  // Cross pattern
  if (showCross) {
    drawCrossPattern(ctx, width, height, finalTextColor, borderWidth);
  }

  // Border
  if (borderPadding > 0) {
    drawBorder(ctx, width, height, borderPadding, borderWidth, finalTextColor);
  }

  // Export
  switch (format) {
    case "jpeg":
      return canvas.toBuffer("image/jpeg");
    case "webp":
      return canvas.toBuffer("image/webp");
    default:
      return canvas.toBuffer("image/png");
  }
}

// Validation
export function validateSize(width: number, height: number): { valid: boolean; error?: string } {
  if (width < DEFAULTS.MIN_SIZE || height < DEFAULTS.MIN_SIZE) {
    return { valid: false, error: `Minimum size is ${DEFAULTS.MIN_SIZE}x${DEFAULTS.MIN_SIZE} pixels` };
  }
  if (width > DEFAULTS.MAX_SIZE || height > DEFAULTS.MAX_SIZE) {
    return { valid: false, error: `Maximum size is ${DEFAULTS.MAX_SIZE}x${DEFAULTS.MAX_SIZE} pixels` };
  }
  return { valid: true };
}

export function parseSize(sizeStr: string): { width: number; height: number } {
  const match = sizeStr.match(/^(\d+)x(\d+)$/i);
  if (!match || !match[1] || !match[2]) {
    throw new Error(`Invalid size format: "${sizeStr}". Use format like "100x100" or "1920x1080"`);
  }
  return {
    width: parseInt(match[1], 10),
    height: parseInt(match[2], 10),
  };
}

export function getMimeType(format: string): string {
  switch (format) {
    case "jpeg":
      return "image/jpeg";
    case "webp":
      return "image/webp";
    default:
      return "image/png";
  }
}
