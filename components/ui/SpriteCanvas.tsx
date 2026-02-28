"use client";

import ControlsPanel from "./sprite-animator/ControlsPanel";
import PlaybackControlsPanel from "./sprite-animator/PlaybackControlsPanel";
import PreviewPanel from "./sprite-animator/PreviewPanel";
import UploadDropzone from "./sprite-animator/UploadDropzone";
import { useSpriteAnimator } from "./sprite-animator/useSpriteAnimator";

export default function SpriteCanvas() {
  const animator = useSpriteAnimator();

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-4 rounded-xl border border-neutral-300 bg-neutral-50 p-4 shadow-[0_8px_28px_rgba(0,0,0,0.08)]">
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="space-y-3">
          <PreviewPanel
            previewStyle={animator.previewStyle}
            previewAspectRatio={animator.previewAspectRatio}
          />
          <PlaybackControlsPanel
            hasSprite={animator.hasSprite}
            loop={animator.loop}
            onLoopChange={animator.setLoop}
            onPlay={animator.onPlay}
            onPause={animator.onPause}
            onStop={animator.onStop}
          />
        </div>

        <aside className="space-y-3 rounded-lg border border-neutral-300 bg-white p-3">
          <UploadDropzone
            fileInputRef={animator.fileInputRef}
            isDragging={animator.isDragging}
            sheetUrl={animator.sheetUrl}
            sheetAspectRatio={animator.sheetAspectRatio}
            gridUsedHeightPercent={animator.gridUsedHeightPercent}
            currentFrame={animator.currentFrame}
            presetLabel={animator.selectedFormat.label}
            onOpenFileDialog={animator.openFileDialog}
            onFileInputChange={animator.onFileInputChange}
            onDrop={animator.onDrop}
            onDragOver={animator.onDragOver}
            onDragEnter={animator.onDragEnter}
            onDragLeave={animator.onDragLeave}
            onDropzoneKeyDown={animator.onDropzoneKeyDown}
          />

          <ControlsPanel
            spriteFormatId={animator.spriteFormatId}
            fps={animator.fps}
            statusText={animator.uploadStatus.text}
            statusTone={animator.statusTone}
            exportStatus={animator.exportStatus}
            isExportingGif={animator.isExportingGif}
            isExportingVideo={animator.isExportingVideo}
            hasSprite={animator.hasSprite}
            onPresetChange={animator.onPresetChange}
            onFpsChange={animator.setFps}
            onExportGif={animator.onExportGif}
            onExportVideo={animator.onExportVideo}
          />
        </aside>
      </div>
    </section>
  );
}
