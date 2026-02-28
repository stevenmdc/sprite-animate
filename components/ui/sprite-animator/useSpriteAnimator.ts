import { GIFEncoder, applyPalette, quantize } from "gifenc";
import { ChangeEvent, CSSProperties, DragEvent, KeyboardEvent as ReactKeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_FPS, TOTAL_FRAMES, type SpriteFormat, type SpriteFormatId } from "./constants";
import type { FrameMetrics, ImageSize, UploadStatus } from "./types";
import {
  buildStripFromGrid,
  downloadBlob,
  fileNameBase,
  getGridCompatibility,
  getSpriteFormat,
  getStatusTone,
  getUploadStatusText,
  loadImage,
  nextFrame,
  prevFrame,
} from "./utils";

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function useSpriteAnimator() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sheetObjectUrlRef = useRef<string | null>(null);
  const playStartMsRef = useRef<number>(0);

  const [sheetUrl, setSheetUrl] = useState<string | null>(null);
  const [stripUrl, setStripUrl] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>({
    kind: "idle",
    text: "Drop a sprite sheet here, or click to browse.",
  });
  const [spriteFormatId, setSpriteFormatId] = useState<SpriteFormatId>("sheet_1024x1024");
  const [frameMetrics, setFrameMetrics] = useState<FrameMetrics | null>(null);
  const [imageSize, setImageSize] = useState<ImageSize | null>(null);
  const [loadedFileName, setLoadedFileName] = useState<string>("");
  const [fps, setFps] = useState<number>(DEFAULT_FPS);
  const [currentFrame, setCurrentFrame] = useState<number>(0);
  const [loop, setLoop] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [exportStatus, setExportStatus] = useState<string>("");
  const [isExportingGif, setIsExportingGif] = useState<boolean>(false);
  const [isExportingVideo, setIsExportingVideo] = useState<boolean>(false);

  const selectedFormat = useMemo(() => getSpriteFormat(spriteFormatId), [spriteFormatId]);
  const frameDurationMs = useMemo(() => 1000 / fps, [fps]);

  const sheetAspectRatio = useMemo(() => {
    if (imageSize && imageSize.width > 0 && imageSize.height > 0) {
      return `${imageSize.width} / ${imageSize.height}`;
    }
    return `${selectedFormat.expectedWidth} / ${selectedFormat.expectedHeight}`;
  }, [imageSize, selectedFormat]);

  const gridUsedHeightPercent = useMemo(() => {
    if (!frameMetrics || !imageSize || imageSize.height <= 0) {
      return 100;
    }

    return (frameMetrics.usableHeight / imageSize.height) * 100;
  }, [frameMetrics, imageSize]);

  const previewAspectRatio = useMemo(() => {
    if (!frameMetrics) {
      return "1 / 1";
    }
    return `${frameMetrics.frameWidth} / ${frameMetrics.frameHeight}`;
  }, [frameMetrics]);

  const previewStyle = useMemo(() => {
    if (!stripUrl || !frameMetrics) {
      return undefined;
    }

    const normalizedPositionPercent =
      TOTAL_FRAMES > 1 ? (currentFrame / (TOTAL_FRAMES - 1)) * 100 : 0;

    return {
      backgroundImage: `url(${stripUrl})`,
      backgroundSize: `${TOTAL_FRAMES * 100}% 100%`,
      backgroundPosition: `${normalizedPositionPercent}% 0%`,
    } as CSSProperties;
  }, [currentFrame, frameMetrics, stripUrl]);

  const statusTone = useMemo(() => getStatusTone(uploadStatus.kind), [uploadStatus.kind]);

  const applyProcessedSheet = (
    objectUrl: string,
    fileName: string,
    format: SpriteFormat,
    imageWidth: number,
    imageHeight: number,
    nextFrameMetrics: FrameMetrics,
    nextStripUrl: string,
  ) => {
    const compatibility = getGridCompatibility(imageWidth, imageHeight);

    setSheetUrl(objectUrl);
    setImageSize({ width: imageWidth, height: imageHeight });
    setLoadedFileName(fileName);
    setCurrentFrame(0);
    setIsPlaying(false);

    setStripUrl(nextStripUrl);
    setFrameMetrics(nextFrameMetrics);
    setUploadStatus(
      getUploadStatusText(
        fileName,
        imageWidth,
        imageHeight,
        nextFrameMetrics,
        format,
        compatibility,
      ),
    );

    return compatibility;
  };

  useEffect(() => {
    return () => {
      if (sheetObjectUrlRef.current) {
        URL.revokeObjectURL(sheetObjectUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || !stripUrl) {
      return;
    }

    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - playStartMsRef.current;
      const frameFloat = elapsed / frameDurationMs;
      const frameIndex = Math.floor(frameFloat);

      if (loop) {
        setCurrentFrame(frameIndex % TOTAL_FRAMES);
        rafId = requestAnimationFrame(tick);
        return;
      }

      const clamped = Math.min(frameIndex, TOTAL_FRAMES - 1);
      setCurrentFrame(clamped);

      if (frameIndex >= TOTAL_FRAMES) {
        setIsPlaying(false);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [frameDurationMs, isPlaying, loop, stripUrl]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName;
      const isTypingContext =
        tagName === "INPUT" ||
        tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (isTypingContext) {
        return;
      }

      if (event.code === "Space") {
        event.preventDefault();
        if (!stripUrl) {
          return;
        }

        if (isPlaying) {
          setIsPlaying(false);
          return;
        }

        playStartMsRef.current = performance.now() - currentFrame * frameDurationMs;
        setIsPlaying(true);
        return;
      }

      if (event.code === "ArrowRight") {
        event.preventDefault();
        setIsPlaying(false);
        setCurrentFrame((frame) => nextFrame(frame));
        return;
      }

      if (event.code === "ArrowLeft") {
        event.preventDefault();
        setIsPlaying(false);
        setCurrentFrame((frame) => prevFrame(frame));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [currentFrame, frameDurationMs, isPlaying, stripUrl]);

  const processSheetFromUrl = async (
    objectUrl: string,
    fileName: string,
    format: SpriteFormat,
  ) => {
    const {
      stripDataUrl,
      imageHeight,
      imageWidth,
      frameMetrics: nextFrameMetrics,
    } = await buildStripFromGrid(objectUrl);

    return applyProcessedSheet(
      objectUrl,
      fileName,
      format,
      imageWidth,
      imageHeight,
      nextFrameMetrics,
      stripDataUrl,
    );
  };

  const onUploadFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setUploadStatus({
        kind: "error",
        text: "File type not supported. Please upload an image file.",
      });
      return;
    }

    if (sheetObjectUrlRef.current) {
      URL.revokeObjectURL(sheetObjectUrlRef.current);
    }

    const objectUrl = URL.createObjectURL(file);
    sheetObjectUrlRef.current = objectUrl;

    try {
      await processSheetFromUrl(objectUrl, file.name, selectedFormat);
      setExportStatus("");
    } catch {
      setUploadStatus({
        kind: "error",
        text: "Could not decode image. Try another sprite sheet.",
      });
      setSheetUrl(null);
      setStripUrl(null);
      setFrameMetrics(null);
      setImageSize(null);
      setLoadedFileName("");
      setIsPlaying(false);
      URL.revokeObjectURL(objectUrl);
      if (sheetObjectUrlRef.current === objectUrl) {
        sheetObjectUrlRef.current = null;
      }
    }
  };

  const onFileInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    await onUploadFile(file);
    event.target.value = "";
  };

  const onDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];
    if (!file) {
      return;
    }

    await onUploadFile(file);
  };

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const onDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const onDropzoneKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      fileInputRef.current?.click();
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const onPlay = () => {
    if (!stripUrl) {
      return;
    }

    if (!loop && currentFrame === TOTAL_FRAMES - 1) {
      setCurrentFrame(0);
      playStartMsRef.current = performance.now();
      setIsPlaying(true);
      return;
    }

    playStartMsRef.current = performance.now() - currentFrame * frameDurationMs;
    setIsPlaying(true);
  };

  const onPause = () => {
    setIsPlaying(false);
  };

  const onStop = () => {
    setIsPlaying(false);
    setCurrentFrame(0);
  };

  const onFramePick = (frame: number) => {
    setIsPlaying(false);
    setCurrentFrame(frame);
  };

  const onPresetChange = async (nextFormatId: SpriteFormatId) => {
    setSpriteFormatId(nextFormatId);

    if (!sheetObjectUrlRef.current || !loadedFileName) {
      return;
    }

    const nextFormat = getSpriteFormat(nextFormatId);
    try {
      await processSheetFromUrl(
        sheetObjectUrlRef.current,
        loadedFileName,
        nextFormat,
      );
    } catch {
      setUploadStatus({
        kind: "error",
        text: "Could not reprocess image with the selected preset.",
      });
    }
  };

  const onExportGif = async () => {
    if (!stripUrl || !frameMetrics) {
      setExportStatus("Load a sprite sheet before exporting.");
      return;
    }

    setIsExportingGif(true);
    setExportStatus("Encoding GIF...");

    try {
      const stripImage = await loadImage(stripUrl);
      const canvas = document.createElement("canvas");
      canvas.width = frameMetrics.frameWidth;
      canvas.height = frameMetrics.frameHeight;
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Canvas context unavailable.");
      }

      context.imageSmoothingEnabled = false;
      const gif = GIFEncoder();
      const delay = Math.max(16, Math.round(1000 / fps));

      for (let frameIndex = 0; frameIndex < TOTAL_FRAMES; frameIndex += 1) {
        context.clearRect(0, 0, frameMetrics.frameWidth, frameMetrics.frameHeight);
        context.drawImage(
          stripImage,
          frameIndex * frameMetrics.frameWidth,
          0,
          frameMetrics.frameWidth,
          frameMetrics.frameHeight,
          0,
          0,
          frameMetrics.frameWidth,
          frameMetrics.frameHeight,
        );

        const imageData = context.getImageData(
          0,
          0,
          frameMetrics.frameWidth,
          frameMetrics.frameHeight,
        );

        const palette = quantize(imageData.data, 256);
        const indexedPixels = applyPalette(imageData.data, palette);
        const frameOptions = {
          palette,
          delay,
          ...(frameIndex === 0 ? { repeat: loop ? 0 : -1 } : {}),
        };

        gif.writeFrame(
          indexedPixels,
          frameMetrics.frameWidth,
          frameMetrics.frameHeight,
          frameOptions,
        );
      }

      gif.finish();

      const output = Uint8Array.from(gif.bytes());
      const blob = new Blob([output.buffer], { type: "image/gif" });
      const baseName = fileNameBase(loadedFileName || "sprite");
      downloadBlob(blob, `${baseName}-${fps}fps.gif`);
      setExportStatus("GIF export complete.");
    } catch {
      setExportStatus("GIF export failed.");
    } finally {
      setIsExportingGif(false);
    }
  };

  const onExportVideo = async () => {
    if (!stripUrl || !frameMetrics) {
      setExportStatus("Load a sprite sheet before exporting.");
      return;
    }

    if (typeof MediaRecorder === "undefined") {
      setExportStatus("Video export is not supported in this browser.");
      return;
    }

    setIsExportingVideo(true);
    setExportStatus("Recording video...");

    let stream: MediaStream | null = null;

    try {
      const stripImage = await loadImage(stripUrl);
      const canvas = document.createElement("canvas");
      canvas.width = frameMetrics.frameWidth;
      canvas.height = frameMetrics.frameHeight;
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Canvas context unavailable.");
      }

      context.imageSmoothingEnabled = false;

      const preferredMimeTypes = ["video/mp4;codecs=avc1", "video/mp4"];
      const fallbackMimeTypes = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];

      let mimeType = preferredMimeTypes.find((value) => MediaRecorder.isTypeSupported(value));
      let exportExtension = "mp4";
      let usedFallback = false;

      if (!mimeType) {
        mimeType = fallbackMimeTypes.find((value) => MediaRecorder.isTypeSupported(value));
        exportExtension = "webm";
        usedFallback = true;
      }

      if (!mimeType) {
        throw new Error("No supported video codec found.");
      }

      stream = canvas.captureStream(Math.max(1, fps));
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];

      const stopPromise = new Promise<void>((resolve, reject) => {
        recorder.ondataavailable = (event: BlobEvent) => {
          if (event.data.size > 0) {
            chunks.push(event.data);
          }
        };
        recorder.onstop = () => resolve();
        recorder.onerror = () => reject(new Error("Recorder error"));
      });

      recorder.start();

      const frameDelayMs = Math.max(16, Math.round(1000 / fps));
      for (let frameIndex = 0; frameIndex < TOTAL_FRAMES; frameIndex += 1) {
        context.clearRect(0, 0, frameMetrics.frameWidth, frameMetrics.frameHeight);
        context.drawImage(
          stripImage,
          frameIndex * frameMetrics.frameWidth,
          0,
          frameMetrics.frameWidth,
          frameMetrics.frameHeight,
          0,
          0,
          frameMetrics.frameWidth,
          frameMetrics.frameHeight,
        );
        await wait(frameDelayMs);
      }

      recorder.stop();
      await stopPromise;

      const videoBlob = new Blob(chunks, { type: mimeType });
      const baseName = fileNameBase(loadedFileName || "sprite");
      downloadBlob(videoBlob, `${baseName}-${fps}fps.${exportExtension}`);

      if (usedFallback) {
        setExportStatus("Video export complete as WebM (MP4 encoder unavailable).");
      } else {
        setExportStatus("MP4 export complete.");
      }
    } catch {
      setExportStatus("Video export failed.");
    } finally {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      setIsExportingVideo(false);
    }
  };

  return {
    fileInputRef,
    sheetUrl,
    uploadStatus,
    spriteFormatId,
    selectedFormat,
    fps,
    currentFrame,
    loop,
    isPlaying,
    isDragging,
    previewStyle,
    previewAspectRatio,
    sheetAspectRatio,
    gridUsedHeightPercent,
    statusTone,
    hasSprite: Boolean(stripUrl && frameMetrics),
    exportStatus,
    isExportingGif,
    isExportingVideo,
    onPresetChange,
    onFileInputChange,
    onDrop,
    onDragOver,
    onDragEnter,
    onDragLeave,
    onDropzoneKeyDown,
    openFileDialog,
    setFps,
    setLoop,
    onPlay,
    onPause,
    onStop,
    onFramePick,
    onExportGif,
    onExportVideo,
  };
}
