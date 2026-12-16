import { initials, slugify } from "@/lib/format";

export interface EAwardInput {
  artistName: string;
  categoryName: string;
  seasonName?: string;
  artistImageUrl?: string;
}

const WIDTH = 1080;
const HEIGHT = 1350;

const GOLD = "#d4af37";
const GOLD_LIGHT = "#f2d675";
const GROUND = "#0a0a0a";
const SURFACE = "#141414";
const INK = "#ffffff";
const MUTED = "#a1a1aa";

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawTrophyEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = GOLD;
  ctx.fillStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";

  // Cup bowl
  ctx.beginPath();
  ctx.moveTo(-34, -36);
  ctx.lineTo(34, -36);
  ctx.bezierCurveTo(34, 4, 18, 22, 0, 26);
  ctx.bezierCurveTo(-18, 22, -34, 4, -34, -36);
  ctx.closePath();
  ctx.fill();

  // Left handle
  ctx.beginPath();
  ctx.moveTo(-34, -26);
  ctx.bezierCurveTo(-56, -26, -56, 4, -26, 6);
  ctx.stroke();

  // Right handle
  ctx.beginPath();
  ctx.moveTo(34, -26);
  ctx.bezierCurveTo(56, -26, 56, 4, 26, 6);
  ctx.stroke();

  // Stem & base
  ctx.fillRect(-5, 24, 10, 20);
  ctx.fillRect(-26, 42, 52, 8);
  ctx.fillRect(-34, 52, 68, 7);

  // Star inside cup
  ctx.fillStyle = GROUND;
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const outerAngle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const innerAngle = outerAngle + Math.PI / 5;
    const ox = Math.cos(outerAngle) * 12;
    const oy = -10 + Math.sin(outerAngle) * 12;
    const ix = Math.cos(innerAngle) * 5;
    const iy = -10 + Math.sin(innerAngle) * 5;
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCornerBrackets(ctx: CanvasRenderingContext2D, pad: number, size: number) {
  ctx.save();
  ctx.strokeStyle = GOLD_LIGHT;
  ctx.lineWidth = 5;

  const corners: Array<[number, number, number, number]> = [
    [pad, pad, 1, 1],
    [WIDTH - pad, pad, -1, 1],
    [pad, HEIGHT - pad, 1, -1],
    [WIDTH - pad, HEIGHT - pad, -1, -1],
  ];

  for (const [x, y, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x + dx * size, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * size);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders an official 1080x1350 Blog Award 2.0 E-Award PNG data URL in the browser.
 */
export async function renderEAwardDataUrl(input: EAwardInput): Promise<string> {
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading fails
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas rendering is not supported in this browser.");

  // 1. Background + subtle warm gold spotlight
  ctx.fillStyle = GROUND;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glow = ctx.createRadialGradient(WIDTH / 2, 430, 40, WIDTH / 2, 430, 620);
  glow.addColorStop(0, "rgba(212, 175, 55, 0.22)");
  glow.addColorStop(0.55, "rgba(212, 175, 55, 0.06)");
  glow.addColorStop(1, "rgba(10, 10, 10, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 2. Architectural double gold frame
  ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, WIDTH - 84, HEIGHT - 84);

  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(58, 58, WIDTH - 116, HEIGHT - 116);
  drawCornerBrackets(ctx, 58, 42);

  // 3. Top Masthead
  ctx.textAlign = "center";
  ctx.fillStyle = GOLD;
  ctx.font = '700 44px "Bebas Neue", Impact, sans-serif';
  ctx.fillText("BLOG AWARD 2.0", WIDTH / 2, 146);

  const seasonLabel = (input.seasonName || "2026 AWARDS").toUpperCase();
  ctx.fillStyle = MUTED;
  ctx.font = '600 22px "EB Garamond", Georgia, serif';
  ctx.fillText(`OFFICIAL E-AWARD  ·  ${seasonLabel}`, WIDTH / 2, 186);

  // Thin top rule
  ctx.strokeStyle = "rgba(212, 175, 55, 0.4)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(220, 218);
  ctx.lineTo(WIDTH - 220, 218);
  ctx.stroke();

  // 4. Trophy Emblem
  drawTrophyEmblem(ctx, WIDTH / 2, 304, 1.05);

  // 5. Artist Portrait or Gold Monogram Medallion
  const avatarY = 472;
  const avatarRadius = 96;
  const artistImg = input.artistImageUrl ? await loadImage(input.artistImageUrl) : null;

  ctx.save();
  ctx.beginPath();
  ctx.arc(WIDTH / 2, avatarY, avatarRadius + 8, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(WIDTH / 2, avatarY, avatarRadius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (artistImg) {
    const scale = Math.max((avatarRadius * 2) / artistImg.width, (avatarRadius * 2) / artistImg.height);
    const drawW = artistImg.width * scale;
    const drawH = artistImg.height * scale;
    ctx.drawImage(artistImg, WIDTH / 2 - drawW / 2, avatarY - drawH / 2, drawW, drawH);
  } else {
    ctx.fillStyle = SURFACE;
    ctx.fillRect(WIDTH / 2 - avatarRadius, avatarY - avatarRadius, avatarRadius * 2, avatarRadius * 2);
    ctx.fillStyle = GOLD;
    ctx.font = '700 84px "Bebas Neue", Impact, sans-serif';
    ctx.textBaseline = "middle";
    ctx.fillText(initials(input.artistName), WIDTH / 2, avatarY + 6);
    ctx.textBaseline = "alphabetic";
  }
  ctx.restore();

  // 6. "PRESENTED TO" + Winner Name
  ctx.fillStyle = MUTED;
  ctx.font = 'italic 28px "EB Garamond", Georgia, serif';
  ctx.fillText("This official E-Award is proudly presented to", WIDTH / 2, 646);

  const upperName = input.artistName.trim().toUpperCase();
  let nameFontSize = 116;
  ctx.font = `700 ${nameFontSize}px "Bebas Neue", Impact, sans-serif`;
  while (ctx.measureText(upperName).width > WIDTH - 180 && nameFontSize > 64) {
    nameFontSize -= 6;
    ctx.font = `700 ${nameFontSize}px "Bebas Neue", Impact, sans-serif`;
  }
  const nameLines = wrapLines(ctx, upperName, WIDTH - 180).slice(0, 2);
  ctx.fillStyle = INK;
  let cursorY = nameLines.length === 1 ? 764 : 744;
  for (const line of nameLines) {
    ctx.fillText(line, WIDTH / 2, cursorY);
    cursorY += nameFontSize * 0.96;
  }

  // 7. Gold Diamond Divider
  const dividerY = Math.max(826, cursorY - 20);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(190, dividerY);
  ctx.lineTo(WIDTH / 2 - 22, dividerY);
  ctx.moveTo(WIDTH / 2 + 22, dividerY);
  ctx.lineTo(WIDTH - 190, dividerY);
  ctx.stroke();

  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(WIDTH / 2, dividerY - 10);
  ctx.lineTo(WIDTH / 2 + 10, dividerY);
  ctx.lineTo(WIDTH / 2, dividerY + 10);
  ctx.lineTo(WIDTH / 2 - 10, dividerY);
  ctx.closePath();
  ctx.fill();

  // 8. Category Band
  const catLabelY = dividerY + 62;
  ctx.fillStyle = MUTED;
  ctx.font = '600 24px "EB Garamond", Georgia, serif';
  ctx.fillText("OFFICIAL WINNER", WIDTH / 2, catLabelY);

  const upperCategory = input.categoryName.trim().toUpperCase();
  let catFontSize = 66;
  ctx.font = `700 ${catFontSize}px "Bebas Neue", Impact, sans-serif`;
  while (ctx.measureText(upperCategory).width > WIDTH - 200 && catFontSize > 42) {
    catFontSize -= 4;
    ctx.font = `700 ${catFontSize}px "Bebas Neue", Impact, sans-serif`;
  }
  const catLines = wrapLines(ctx, upperCategory, WIDTH - 200).slice(0, 2);

  // Gold ribbon pill behind category
  const boxHeight = catLines.length === 1 ? 94 : 154;
  const boxTop = catLabelY + 24;
  ctx.fillStyle = GOLD;
  ctx.fillRect(140, boxTop, WIDTH - 280, boxHeight);

  ctx.fillStyle = GROUND;
  ctx.font = `700 ${catFontSize}px "Bebas Neue", Impact, sans-serif`;
  let catY = boxTop + (catLines.length === 1 ? 68 : 64);
  for (const line of catLines) {
    ctx.fillText(line, WIDTH / 2, catY);
    catY += catFontSize * 0.96;
  }

  // 9. Footer Signature & Seal
  ctx.fillStyle = MUTED;
  ctx.font = 'italic 26px "EB Garamond", Georgia, serif';
  ctx.fillText("Celebrating Nigeria's Next Big Musical Talents", WIDTH / 2, 1188);

  ctx.fillStyle = GOLD;
  ctx.font = '700 28px "Bebas Neue", Impact, sans-serif';
  ctx.fillText(`VERIFIED WINNER  ·  BLOG AWARD 2.0  ·  ${seasonLabel}`, WIDTH / 2, 1236);

  return canvas.toDataURL("image/png");
}

export function eAwardFilename(artistName: string, categoryName: string): string {
  const artist = slugify(artistName) || "winner";
  const category = slugify(categoryName) || "award";
  return `blog-award-e-award-${artist}-${category}.png`;
}
