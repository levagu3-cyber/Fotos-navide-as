import {
  CaptionSettings,
  ExportFormat,
  LoadedPhoto,
  PhotoAdjustments,
  PhotoTransform,
  WreathFrame,
} from '../types';

export function buildCssFilter(adj: PhotoAdjustments): string {
  const parts = [
    `brightness(${adj.brightness}%)`,
    `contrast(${adj.contrast}%)`,
    `saturate(${adj.saturation}%)`,
  ];
  if (adj.warmth > 0) {
    parts.push(`sepia(${adj.warmth}%)`);
  }
  if (adj.grayscale > 0) {
    parts.push(`grayscale(${adj.grayscale}%)`);
  }
  return parts.join(' ');
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo cargar la imagen.'));
    img.src = src;
  });
}

/**
 * Computes the base draw dimensions (normalized to a 1x1 canvas) so that
 * the photo snugly covers the frame's transparent opening plus a generous margin.
 */
export function computeCoverSize(
  photoWidth: number,
  photoHeight: number,
  frame: WreathFrame,
): { normW: number; normH: number } {
  const targetW = Math.min(0.98, frame.opening.rw + 0.14);
  const targetH = Math.min(0.98, frame.opening.rh + 0.14);
  const photoAspect = photoWidth / photoHeight;
  const targetAspect = targetW / targetH;

  if (photoAspect >= targetAspect) {
    return {
      normH: targetH,
      normW: targetH * photoAspect,
    };
  }
  return {
    normW: targetW,
    normH: targetW / photoAspect,
  };
}

export interface RenderCompositionOptions {
  frame: WreathFrame;
  photo: LoadedPhoto | null;
  transform: PhotoTransform;
  adjustments: PhotoAdjustments;
  innerMatColor: string;
  caption: CaptionSettings;
  size: number;
}

export async function renderCompositionToCanvas(
  options: RenderCompositionOptions,
): Promise<HTMLCanvasElement> {
  const { frame, photo, transform, adjustments, innerMatColor, caption, size } = options;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el lienzo.');
  }

  // 1. Base white mat so frame corners match seamlessly
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);

  // 2. Inner opening mat color (fills transparent wreath center cleanly)
  ctx.fillStyle = innerMatColor;
  ctx.fillRect(0, 0, size, size);

  // 3. Draw user photo centered on the frame's opening
  if (photo) {
    const photoImg = await loadImage(photo.src);
    const { normW, normH } = computeCoverSize(photo.width, photo.height, frame);
    const drawW = normW * size;
    const drawH = normH * size;

    const anchorX = (frame.opening.cx + transform.x) * size;
    const anchorY = (frame.opening.cy + transform.y) * size;

    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.rotate((transform.rotation * Math.PI) / 180);
    ctx.scale(
      transform.scale * (transform.flipX ? -1 : 1),
      transform.scale * (transform.flipY ? -1 : 1),
    );
    ctx.filter = buildCssFilter(adjustments);
    ctx.drawImage(photoImg, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  // 4. Draw wreath frame on top
  const frameImg = await loadImage(frame.src);
  ctx.drawImage(frameImg, 0, 0, size, size);

  // 5. Optional clean greeting caption along bottom edge
  if (caption.enabled && caption.text.trim()) {
    const text = caption.text.trim();
    const fontSize = Math.round(size * 0.044);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = caption.color;
    ctx.font =
      caption.font === 'serif'
        ? `600 ${fontSize}px "Fraunces", Georgia, serif`
        : `600 ${fontSize * 0.88}px "DM Sans", sans-serif`;

    // Subtle soft white plate behind text so it remains legible over branches
    const y = size * 0.942;
    const metrics = ctx.measureText(text);
    const padX = fontSize * 0.65;
    const padY = fontSize * 0.34;
    const rectW = metrics.width + padX * 2;
    const rectH = fontSize + padY * 1.3;
    const rectX = (size - rectW) / 2;
    const rectY = y - rectH / 2;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.roundRect(rectX, rectY, rectW, rectH, rectH / 2);
    ctx.fill();

    ctx.fillStyle = caption.color;
    ctx.fillText(text, size / 2, y + 1);
    ctx.restore();
  }

  return canvas;
}

export async function exportCompositionDataUrl(
  options: RenderCompositionOptions,
  format: ExportFormat,
  quality = 0.94,
): Promise<string> {
  const canvas = await renderCompositionToCanvas(options);
  const mime =
    format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
  return canvas.toDataURL(mime, format === 'png' ? undefined : quality);
}

export function triggerDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Estimates the transparent inner hole of a user-uploaded PNG frame
 * so custom frames also auto-center photos cleanly.
 */
export async function detectFrameOpening(src: string): Promise<{
  width: number;
  height: number;
  opening: { cx: number; cy: number; rw: number; rh: number };
}> {
  const img = await loadImage(src);
  const sampleSize = 128;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      width: img.naturalWidth || 1500,
      height: img.naturalHeight || 1500,
      opening: { cx: 0.5, cy: 0.5, rw: 0.62, rh: 0.62 },
    };
  }

  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);
  const isTransparent = (x: number, y: number) => data[(y * sampleSize + x) * 4 + 3] < 128;

  const startX = Math.floor(sampleSize / 2);
  const startY = Math.floor(sampleSize / 2);
  if (!isTransparent(startX, startY)) {
    return {
      width: img.naturalWidth || 1500,
      height: img.naturalHeight || 1500,
      opening: { cx: 0.5, cy: 0.5, rw: 0.62, rh: 0.62 },
    };
  }

  const visited = new Uint8Array(sampleSize * sampleSize);
  const stack: Array<[number, number]> = [[startX, startY]];
  visited[startY * sampleSize + startX] = 1;
  let minX = sampleSize;
  let maxX = 0;
  let minY = sampleSize;
  let maxY = 0;

  while (stack.length > 0) {
    const [x, y] = stack.pop()!;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;

    const neighbors: Array<[number, number]> = [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ];
    for (const [nx, ny] of neighbors) {
      if (
        nx >= 0 &&
        nx < sampleSize &&
        ny >= 0 &&
        ny < sampleSize &&
        !visited[ny * sampleSize + nx] &&
        isTransparent(nx, ny)
      ) {
        visited[ny * sampleSize + nx] = 1;
        stack.push([nx, ny]);
      }
    }
  }

  const rw = Math.max(0.25, (maxX - minX) / sampleSize);
  const rh = Math.max(0.25, (maxY - minY) / sampleSize);
  const cx = (minX + maxX) / 2 / sampleSize;
  const cy = (minY + maxY) / 2 / sampleSize;

  return {
    width: img.naturalWidth || 1500,
    height: img.naturalHeight || 1500,
    opening: { cx, cy, rw, rh },
  };
}
