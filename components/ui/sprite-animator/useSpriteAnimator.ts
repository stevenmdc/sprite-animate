import { ChangeEvent, CSSProperties, DragEvent, KeyboardEvent as ReactKeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_FPS, TOTAL_FRAMES, type SpriteFormatId } from "./constants";
import type { FrameMetrics, ImageSize, UploadStatus } from "./types";
import { buildStripFromGrid, getSpriteFormat, getStatusTone, getUploadStatusText, nextFrame, prevFrame } from "./utils";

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
  const [showFramePicker, setShowFramePicker] = useState<boolean>(false);
  const [loop, setLoop] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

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
  }, [currentFrame, fps, frameDurationMs, isPlaying, stripUrl]);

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
      const { stripDataUrl, imageHeight, imageWidth, frameMetrics: nextFrameMetrics } =
        await buildStripFromGrid(objectUrl);

      setSheetUrl(objectUrl);
      setStripUrl(stripDataUrl);
      setCurrentFrame(0);
      setIsPlaying(false);
      setFrameMetrics(nextFrameMetrics);
      setImageSize({ width: imageWidth, height: imageHeight });
      setLoadedFileName(file.name);
      setUploadStatus(
        getUploadStatusText(file.name, imageWidth, imageHeight, nextFrameMetrics, selectedFormat),
      );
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

  const onToggleFramePicker = () => {
    setShowFramePicker((value) => !value);
  };

  const onPresetChange = async (nextFormatId: SpriteFormatId) => {
    setSpriteFormatId(nextFormatId);

    if (sheetObjectUrlRef.current && loadedFileName) {
      const nextFormat = getSpriteFormat(nextFormatId);
      try {
        const { stripDataUrl, imageHeight, imageWidth, frameMetrics: nextFrameMetrics } =
          await buildStripFromGrid(sheetObjectUrlRef.current);
        setStripUrl(stripDataUrl);
        setFrameMetrics(nextFrameMetrics);
        setImageSize({ width: imageWidth, height: imageHeight });
        setUploadStatus(
          getUploadStatusText(
            loadedFileName,
            imageWidth,
            imageHeight,
            nextFrameMetrics,
            nextFormat,
          ),
        );
        setCurrentFrame(0);
        setIsPlaying(false);
      } catch {
        setUploadStatus({
          kind: "error",
          text: "Could not reprocess image with the selected preset.",
        });
      }
      return;
    }

    if (imageSize && frameMetrics && loadedFileName) {
      setUploadStatus(
        getUploadStatusText(
          loadedFileName,
          imageSize.width,
          imageSize.height,
          frameMetrics,
          getSpriteFormat(nextFormatId),
        ),
      );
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
    showFramePicker,
    loop,
    isPlaying,
    isDragging,
    previewStyle,
    previewAspectRatio,
    sheetAspectRatio,
    gridUsedHeightPercent,
    statusTone,
    hasSprite: Boolean(stripUrl),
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
    onToggleFramePicker,
  };
}
