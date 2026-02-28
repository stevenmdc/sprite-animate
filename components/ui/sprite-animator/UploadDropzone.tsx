import type { ChangeEvent, DragEvent, KeyboardEvent as ReactKeyboardEvent, RefObject } from "react";

type UploadDropzoneProps = {
  fileInputRef: RefObject<HTMLInputElement | null>;
  isDragging: boolean;
  sheetUrl: string | null;
  sheetAspectRatio: string;
  gridUsedHeightPercent: number;
  currentFrame: number;
  presetLabel: string;
  onOpenFileDialog: () => void;
  onFileInputChange: (event: ChangeEvent<HTMLInputElement>) => void | Promise<void>;
  onDrop: (event: DragEvent<HTMLDivElement>) => void | Promise<void>;
  onDragOver: (event: DragEvent<HTMLDivElement>) => void;
  onDragEnter: (event: DragEvent<HTMLDivElement>) => void;
  onDragLeave: (event: DragEvent<HTMLDivElement>) => void;
  onDropzoneKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
};

export default function UploadDropzone({
  fileInputRef,
  isDragging,
  sheetUrl,
  sheetAspectRatio,
  gridUsedHeightPercent,
  currentFrame,
  presetLabel,
  onOpenFileDialog,
  onFileInputChange,
  onDrop,
  onDragOver,
  onDragEnter,
  onDragLeave,
  onDropzoneKeyDown,
}: UploadDropzoneProps) {
  const activeCol = currentFrame % 4;
  const activeRow = Math.floor(currentFrame / 4);
  const usedAreaPercent = gridUsedHeightPercent;

  return (
    <div
      className={`group relative cursor-pointer rounded-lg border-2 border-dashed bg-white p-3 transition-all duration-200 ${
        isDragging
          ? "border-neutral-600 shadow-[inset_0_0_0_1px_rgb(82,82,82)]"
          : "border-neutral-300 hover:border-neutral-500"
      }`}
      onClick={onOpenFileDialog}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      role="button"
      tabIndex={0}
      onKeyDown={onDropzoneKeyDown}
    >
      <input
        ref={fileInputRef}
        className="hidden"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={onFileInputChange}
      />

      {sheetUrl ? (
        <div
          className="relative mx-auto w-full overflow-hidden rounded-lg border border-neutral-300 bg-neutral-100"
          style={{ aspectRatio: sheetAspectRatio }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={sheetUrl}
            alt="Uploaded sprite sheet"
            className="h-full w-full object-contain"
            style={{ imageRendering: "pixelated" }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-0"
            style={{ height: `${usedAreaPercent}%` }}
          >
            <div
              className="absolute inset-0 opacity-75"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(82,82,82,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(82,82,82,0.5) 1px, transparent 1px)",
                backgroundSize: "25% 100%, 100% 33.333%",
              }}
            />
            <div
              className="absolute border-2 border-neutral-900/80 bg-neutral-900/10"
              style={{
                width: "25%",
                height: "33.333%",
                left: `${activeCol * 25}%`,
                top: `${activeRow * 33.333}%`,
              }}
            />
          </div>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 bg-neutral-900/12"
            style={{
              height: `${Math.max(0, 100 - usedAreaPercent)}%`,
            }}
          />
          <div className="pointer-events-none absolute left-2 top-2 rounded bg-neutral-900/80 px-1.5 py-0.5 font-mono text-[10px] text-neutral-100">
            Source Grid 4x3
          </div>
        </div>
      ) : (
        <div className="flex h-52 flex-col items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100 text-neutral-500">
          <p className="text-xs font-medium">Drop sprite sheet here</p>
          <p className="font-mono text-xs">Preset: {presetLabel} | 4x3 | 12 frames</p>
        </div>
      )}
    </div>
  );
}
