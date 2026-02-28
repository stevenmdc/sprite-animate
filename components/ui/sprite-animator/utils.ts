import { COLUMNS, ROWS, SPRITE_FORMATS, TOTAL_FRAMES, type SpriteFormat, type SpriteFormatId } from "./constants";
import type { FrameMetrics, UploadStatus } from "./types";

export function getSpriteFormat(formatId: SpriteFormatId): SpriteFormat {
  const format = SPRITE_FORMATS.find((entry) => entry.id === formatId);
  if (!format) {
    return SPRITE_FORMATS[0];
  }
  return format;
}

export function frameLabel(frame: number): string {
  return `Frame ${frame + 1} / ${TOTAL_FRAMES}`;
}

export function nextFrame(frame: number): number {
  return (frame + 1) % TOTAL_FRAMES;
}

export function prevFrame(frame: number): number {
  return (frame - 1 + TOTAL_FRAMES) % TOTAL_FRAMES;
}

export async function buildStripFromGrid(url: string): Promise<{
  stripDataUrl: string;
  imageWidth: number;
  imageHeight: number;
  frameMetrics: FrameMetrics;
}> {
  const image = new Image();
  image.src = url;
  await image.decode();

  const frameWidth = Math.floor(image.naturalWidth / COLUMNS);
  const frameHeight = Math.floor(image.naturalHeight / ROWS);

  const usableWidth = frameWidth * COLUMNS;
  const usableHeight = frameHeight * ROWS;

  if (usableWidth <= 0 || usableHeight <= 0) {
    throw new Error("Invalid sprite dimensions");
  }

  const stripWidth = frameWidth * TOTAL_FRAMES;

  const canvas = document.createElement("canvas");
  canvas.width = stripWidth;
  canvas.height = frameHeight;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Unable to create canvas context");
  }

  context.imageSmoothingEnabled = false;

  for (let frame = 0; frame < TOTAL_FRAMES; frame += 1) {
    const sourceCol = frame % COLUMNS;
    const sourceRow = Math.floor(frame / COLUMNS);

    context.drawImage(
      image,
      sourceCol * frameWidth,
      sourceRow * frameHeight,
      frameWidth,
      frameHeight,
      frame * frameWidth,
      0,
      frameWidth,
      frameHeight,
    );
  }

  return {
    stripDataUrl: canvas.toDataURL("image/png"),
    imageWidth: image.naturalWidth,
    imageHeight: image.naturalHeight,
    frameMetrics: {
      frameWidth,
      frameHeight,
      stripWidth,
      usableWidth,
      usableHeight,
    },
  };
}

export function getUploadStatusText(
  fileName: string,
  imageWidth: number,
  imageHeight: number,
  frameMetrics: FrameMetrics,
  format: SpriteFormat,
): UploadStatus {
  if (imageWidth === format.expectedWidth && imageHeight === format.expectedHeight) {
    return {
      kind: "ok",
      text: `Loaded ${fileName} (${imageWidth}x${imageHeight}) - 4x3 frames ${frameMetrics.frameWidth}x${frameMetrics.frameHeight}.`,
    };
  }

  return {
    kind: "warning",
    text: `Loaded ${imageWidth}x${imageHeight}. Using full-image 4x3 split: ${frameMetrics.frameWidth}x${frameMetrics.frameHeight} frames.`,
  };
}

export function getStatusTone(kind: UploadStatus["kind"]): string {
  if (kind === "error") {
    return "text-red-600";
  }

  if (kind === "warning") {
    return "text-amber-700";
  }

  if (kind === "ok") {
    return "text-emerald-700";
  }

  return "text-neutral-600";
}
