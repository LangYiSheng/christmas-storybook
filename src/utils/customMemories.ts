import type { PolaroidMemory } from '../types';

export const CUSTOM_MEMORIES_STORAGE_KEY = 'christmas_storybook_custom_memories_v1';
export const CUSTOM_MEMORIES_EVENT = 'christmas-custom-memories-changed';
export const MAX_CUSTOM_MEMORIES = 6;

export const PIXEL_LOGICAL_W = 96;
export const PIXEL_LOGICAL_H = 72;
export const PIXEL_OUTPUT_W = 384;
export const PIXEL_OUTPUT_H = 288;

export const MAGNET_PRESET_COLORS = [
  { value: '#d62839', label: '圣诞红' },
  { value: '#1ee683', label: '翡翠绿' },
  { value: '#f4f7fb', label: '冰雪白' },
] as const;

export type MagnetPresetColor = (typeof MAGNET_PRESET_COLORS)[number]['value'];

export interface CustomPolaroidMemory extends PolaroidMemory {
  isCustom: true;
  createdAt: number;
}

export type AlbumMemory = PolaroidMemory & {
  isCustom?: true;
  createdAt?: number;
};

export interface PixelizeResult {
  dataUrl: string;
  approxKb: number;
  logicalWidth: number;
  logicalHeight: number;
  outputWidth: number;
  outputHeight: number;
}

export interface SaveMemoriesResult {
  ok: boolean;
  error?: string;
}

/** Standard 4x4 Bayer ordered dithering threshold matrix (values 0..15). */
const BAYER_4X4: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const MONTHS_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
] as const;

const VALID_MAGNET_COLORS = new Set<string>(MAGNET_PRESET_COLORS.map((c) => c.value));

function clampByte(n: number): number {
  if (n <= 0) return 0;
  if (n >= 255) return 255;
  return n;
}

function quantize5Bit(value: number, bayerOffset: number): number {
  // Subtle neutral contrast boost (1.05x around midpoint) keeps 16-bit sprites crisp without hue shift
  const contrasted = (value - 128) * 1.05 + 128;
  const dithered = clampByte(contrasted + bayerOffset);
  const level = Math.round((dithered * 31) / 255);
  return Math.round((level * 255) / 31);
}

function loadImageElement(src: string, useCrossOrigin: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (useCrossOrigin) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve(img);
      } else {
        reject(new Error('图片尺寸无效，请换一张清晰的照片再试'));
      }
    };
    img.onerror = () => reject(new Error('无法读取该图片，请确认格式为 JPG / PNG / WebP'));
    img.src = src;
  });
}

/**
 * Pure client-side HTML5 Canvas 16-bit photo pixelizer:
 * 1) Center-crops to 4:3
 * 2) Downscales to 96x72 logical pixels
 * 3) Applies gentle 4x4 Bayer ordered dithering + 5-bit-per-channel color quantization
 * 4) Upscales nearest-neighbor (4x) to a crisp 384x288 PNG data URL (~30-60KB)
 */
export async function pixelizePhotoFile(file: File): Promise<PixelizeResult> {
  if (!file.type.startsWith('image/') && !/\.(jpe?g|png|webp|bmp|gif)$/i.test(file.name)) {
    throw new Error('请选择 JPG、PNG 或 WebP 格式的照片文件');
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error('照片文件超过 25MB，请先压缩或换一张照片');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl, false);
    const srcW = img.naturalWidth;
    const srcH = img.naturalHeight;

    // 1. Center-crop to 4:3
    const targetAspect = PIXEL_LOGICAL_W / PIXEL_LOGICAL_H;
    const srcAspect = srcW / srcH;
    let cropX = 0;
    let cropY = 0;
    let cropW = srcW;
    let cropH = srcH;

    if (srcAspect > targetAspect) {
      cropH = srcH;
      cropW = Math.max(1, Math.round(srcH * targetAspect));
      cropX = Math.floor((srcW - cropW) / 2);
    } else {
      cropW = srcW;
      cropH = Math.max(1, Math.round(srcW / targetAspect));
      cropY = Math.floor((srcH - cropH) / 2);
    }

    // 2. Downscale cleanly onto 96x72 logical pixel canvas
    const smallCanvas = document.createElement('canvas');
    smallCanvas.width = PIXEL_LOGICAL_W;
    smallCanvas.height = PIXEL_LOGICAL_H;
    const smallCtx = smallCanvas.getContext('2d', { willReadFrequently: true });
    if (!smallCtx) {
      throw new Error('当前浏览器不支持 Canvas 图像处理');
    }

    // Fill midnight black behind transparent PNG/WebP images
    smallCtx.fillStyle = '#07090d';
    smallCtx.fillRect(0, 0, PIXEL_LOGICAL_W, PIXEL_LOGICAL_H);
    smallCtx.imageSmoothingEnabled = true;
    smallCtx.imageSmoothingQuality = 'high';
    smallCtx.drawImage(
      img,
      cropX,
      cropY,
      cropW,
      cropH,
      0,
      0,
      PIXEL_LOGICAL_W,
      PIXEL_LOGICAL_H
    );

    // 3. Gentle 4x4 Bayer ordered dithering + 5-bit per channel quantization
    const imageData = smallCtx.getImageData(0, 0, PIXEL_LOGICAL_W, PIXEL_LOGICAL_H);
    const pixels = imageData.data;
    const channelStep = 255 / 31; // 5-bit per channel (32 levels)
    const ditherStrength = 0.72;

    for (let y = 0; y < PIXEL_LOGICAL_H; y += 1) {
      const bayerRow = BAYER_4X4[y & 3];
      for (let x = 0; x < PIXEL_LOGICAL_W; x += 1) {
        const idx = (y * PIXEL_LOGICAL_W + x) * 4;
        const threshold = bayerRow[x & 3] / 16 - 0.5;
        const offset = threshold * channelStep * ditherStrength;

        pixels[idx] = quantize5Bit(pixels[idx], offset);
        pixels[idx + 1] = quantize5Bit(pixels[idx + 1], offset);
        pixels[idx + 2] = quantize5Bit(pixels[idx + 2], offset);
        pixels[idx + 3] = 255;
      }
    }
    smallCtx.putImageData(imageData, 0, 0);

    // 4. Nearest-neighbor upscale to crisp 384x288 PNG data URL
    const outCanvas = document.createElement('canvas');
    outCanvas.width = PIXEL_OUTPUT_W;
    outCanvas.height = PIXEL_OUTPUT_H;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) {
      throw new Error('当前浏览器不支持 Canvas 图像导出');
    }
    outCtx.imageSmoothingEnabled = false;
    outCtx.drawImage(
      smallCanvas,
      0,
      0,
      PIXEL_LOGICAL_W,
      PIXEL_LOGICAL_H,
      0,
      0,
      PIXEL_OUTPUT_W,
      PIXEL_OUTPUT_H
    );

    const dataUrl = outCanvas.toDataURL('image/png');
    const base64Body = dataUrl.slice(dataUrl.indexOf(',') + 1);
    const approxKb = Math.max(1, Math.round((base64Body.length * 3) / 4 / 1024));

    return {
      dataUrl,
      approxKb,
      logicalWidth: PIXEL_LOGICAL_W,
      logicalHeight: PIXEL_LOGICAL_H,
      outputWidth: PIXEL_OUTPUT_W,
      outputHeight: PIXEL_OUTPUT_H,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function isValidCustomMemory(value: unknown): value is CustomPolaroidMemory {
  if (!value || typeof value !== 'object') return false;
  const rec = value as Record<string, unknown>;
  return (
    typeof rec.id === 'string' &&
    rec.id.length > 0 &&
    typeof rec.image === 'string' &&
    rec.image.startsWith('data:image/') &&
    typeof rec.title === 'string' &&
    typeof rec.date === 'string' &&
    typeof rec.tag === 'string' &&
    typeof rec.caption === 'string' &&
    typeof rec.tilt === 'number' &&
    Number.isFinite(rec.tilt) &&
    typeof rec.magnetColor === 'string' &&
    rec.isCustom === true &&
    typeof rec.createdAt === 'number' &&
    Number.isFinite(rec.createdAt)
  );
}

export function loadCustomMemories(): CustomPolaroidMemory[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_MEMORIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidCustomMemory).slice(0, MAX_CUSTOM_MEMORIES);
  } catch {
    return [];
  }
}

export function saveCustomMemories(memories: CustomPolaroidMemory[]): SaveMemoriesResult {
  if (typeof window === 'undefined') {
    return { ok: false, error: '当前环境无法访问本地存储' };
  }
  const capped = memories.slice(0, MAX_CUSTOM_MEMORIES);
  try {
    window.localStorage.setItem(CUSTOM_MEMORIES_STORAGE_KEY, JSON.stringify(capped));
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22 ||
        err.code === 1014);
    return {
      ok: false,
      error: isQuota
        ? '浏览器本地存储空间已满，请先删除一张自定义回忆后再试。'
        : '无法写入本地存储（可能处于无痕模式），请稍后再试。',
    };
  }
  window.dispatchEvent(new CustomEvent(CUSTOM_MEMORIES_EVENT));
  return { ok: true };
}

export function formatDefaultMemoryDate(now = new Date()): string {
  const month = MONTHS_SHORT[now.getMonth()] ?? 'DEC';
  const day = String(now.getDate()).padStart(2, '0');
  const hour = String(now.getHours()).padStart(2, '0');
  const minute = String(now.getMinutes()).padStart(2, '0');
  return `${month} ${day} · ${hour}:${minute}`;
}

export function createCustomMemoryRecord(input: {
  image: string;
  title?: string;
  date?: string;
  caption?: string;
  magnetColor?: string;
  existingCount: number;
}): CustomPolaroidMemory {
  const safeMagnet =
    input.magnetColor && VALID_MAGNET_COLORS.has(input.magnetColor)
      ? input.magnetColor
      : '#d62839';
  const cleanTitle = input.title?.trim() || '冬夜限定像素合照';
  const cleanDate = input.date?.trim() || formatDefaultMemoryDate();
  const cleanCaption =
    input.caption?.trim() ||
    '把这一刻定格成 16-bit 复古像素拍立得，亲手钉在雪夜小屋的冰箱门上。';
  const now = Date.now();
  const suffix = Math.random().toString(36).slice(2, 6);

  return {
    id: `custom_${now.toString(36)}_${suffix}`,
    image: input.image,
    title: cleanTitle,
    date: cleanDate,
    tag: '自定义拍立得',
    caption: cleanCaption,
    tilt: input.existingCount % 2 === 0 ? -2.2 : 2.2,
    magnetColor: safeMagnet,
    isCustom: true,
    createdAt: now,
  };
}

function wrapPolaroidText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const chars = Array.from(text.trim());
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    if (ch === '\n') {
      lines.push(current);
      current = '';
      if (lines.length === maxLines) {
        return lines;
      }
      continue;
    }
    const next = current + ch;
    if (ctx.measureText(next).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
      if (lines.length === maxLines) {
        const last = lines[maxLines - 1];
        lines[maxLines - 1] =
          last.length > 1 ? `${last.slice(0, last.length - 1)}…` : `${last}…`;
        return lines;
      }
    } else {
      current = next;
    }
  }

  if (current) {
    if (lines.length < maxLines) {
      lines.push(current);
    } else {
      const last = lines[maxLines - 1];
      lines[maxLines - 1] =
        last.length > 1 ? `${last.slice(0, last.length - 1)}…` : `${last}…`;
    }
  }

  return lines.length > 0 ? lines : [''];
}

function truncatePolaroidLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = '';
  for (const ch of Array.from(text)) {
    if (ctx.measureText(`${out}${ch}…`).width > maxWidth) break;
    out += ch;
  }
  return `${out}…`;
}

function triggerDownloadUrl(href: string, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = href;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Renders any fridge memory (built-in or custom) into a crisp framed 16-bit Noir Polaroid PNG
 * and triggers a browser file download.
 */
export async function exportPolaroidPng(memory: PolaroidMemory): Promise<void> {
  const safeName = memory.id.replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `polaroid_${safeName}.png`;

  try {
    const isDataUrl = memory.image.startsWith('data:');
    const img = await loadImageElement(memory.image, !isDataUrl);

    const imgAspect = img.naturalWidth / img.naturalHeight;
    const isSquare = imgAspect <= 1.15;

    const canvasW = 640;
    const padX = 32;
    const photoTop = 40;
    const photoW = canvasW - padX * 2; // 576
    const photoH = isSquare ? 576 : 432; // 1:1 or 4:3 exact integer multiple
    const footerH = 196;
    const canvasH = photoTop + photoH + footerH;

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas unavailable');
    }

    ctx.imageSmoothingEnabled = false;

    // Snow-White Polaroid paper + crisp ink-black hairline outer border
    ctx.fillStyle = '#f4f7fb';
    ctx.fillRect(0, 0, canvasW, canvasH);
    ctx.strokeStyle = '#07090d';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, canvasW - 4, canvasH - 4);

    // Top-center pixel magnet square
    const magSize = 22;
    const magX = Math.round((canvasW - magSize) / 2);
    const magY = 10;
    ctx.fillStyle = '#07090d';
    ctx.fillRect(magX - 2, magY - 2, magSize + 4, magSize + 4);
    ctx.fillStyle = memory.magnetColor || '#d62839';
    ctx.fillRect(magX, magY, magSize, magSize);
    ctx.fillStyle = '#f4f7fb';
    ctx.fillRect(magX + 4, magY + 4, 4, 4);

    // Darkroom inset photo area (nearest-neighbor crisp pixels)
    ctx.fillStyle = '#07090d';
    ctx.fillRect(padX, photoTop, photoW, photoH);
    ctx.drawImage(img, padX, photoTop, photoW, photoH);
    ctx.strokeStyle = '#07090d';
    ctx.lineWidth = 2;
    ctx.strokeRect(padX - 1, photoTop - 1, photoW + 2, photoH + 2);

    // Editorial metadata & caption in bottom Polaroid margin
    const metaY = photoTop + photoH + 28;
    ctx.textBaseline = 'middle';

    // Date (left) + Tag (right)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#146641';
    ctx.font = '700 13px "Silkscreen", "Courier New", monospace';
    ctx.fillText(truncatePolaroidLine(ctx, memory.date, 280), padX, metaY);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#d62839';
    ctx.font = '700 14px "Noto Serif SC", Georgia, serif';
    ctx.fillText(truncatePolaroidLine(ctx, `■ ${memory.tag}`, 260), canvasW - padX, metaY);

    // Title
    const titleY = metaY + 34;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#07090d';
    ctx.font = '700 24px "Noto Serif SC", Georgia, serif';
    ctx.fillText(truncatePolaroidLine(ctx, memory.title, photoW), padX, titleY);

    // Razor-sharp crimson / emerald / ink hairline divider
    const ruleY = titleY + 24;
    ctx.fillStyle = '#d62839';
    ctx.fillRect(padX, ruleY, 44, 3);
    ctx.fillStyle = '#1ee683';
    ctx.fillRect(padX + 44, ruleY, 26, 3);
    ctx.fillStyle = 'rgba(7, 9, 13, 0.16)';
    ctx.fillRect(padX + 70, ruleY + 1, photoW - 70, 1);

    // Caption (up to 2 crisp lines)
    ctx.fillStyle = 'rgba(7, 9, 13, 0.8)';
    ctx.font = '600 14.5px "Noto Serif SC", Georgia, serif';
    const captionLines = wrapPolaroidText(ctx, memory.caption, photoW, 2);
    captionLines.forEach((line, idx) => {
      ctx.fillText(line, padX, ruleY + 24 + idx * 24);
    });

    // Subtle bottom-right archive micro-stamp
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(7, 9, 13, 0.42)';
    ctx.font = '700 10px "Silkscreen", "Courier New", monospace';
    ctx.fillText('SNOW CABIN // 16-BIT POLAROID', canvasW - padX, canvasH - 18);

    const pngUrl = canvas.toDataURL('image/png');
    triggerDownloadUrl(pngUrl, filename);
  } catch {
    // Graceful fallback: download original image asset directly
    triggerDownloadUrl(memory.image, filename);
  }
}
