"use client";

import ControlsPanel from "./sprite-animator/ControlsPanel";
import FramePickerPanel from "./sprite-animator/FramePickerPanel";
import PlaybackControlsPanel from "./sprite-animator/PlaybackControlsPanel";
import PreviewPanel from "./sprite-animator/PreviewPanel";
import UploadDropzone from "./sprite-animator/UploadDropzone";
import { useSpriteAnimator } from "./sprite-animator/useSpriteAnimator";

export default function SpriteCanvas() {
  const animator = useSpriteAnimator();

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 rounded-2xl border border-neutral-300 bg-neutral-50 p-6 shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
            Pixel Sprite Animator
          </h1>
          <p className="text-sm text-neutral-600">
            4x3 grid, frame size auto from image, CSS steps() playback
          </p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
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

        <aside className="space-y-4 rounded-xl border border-neutral-300 bg-white p-4">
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
          <div className="rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm">
            <span className="font-mono text-xs text-neutral-500">STATUS</span>
            <p className={`font-medium ${animator.statusTone}`}>
              {animator.uploadStatus.text}
            </p>
          </div>

          <ControlsPanel
            spriteFormatId={animator.spriteFormatId}
            selectedFormatHelper={animator.selectedFormat.helper}
            fps={animator.fps}
            onPresetChange={animator.onPresetChange}
            onFpsChange={animator.setFps}
          />
          <button
            type="button"
            onClick={animator.onToggleFramePicker}
            className="w-full rounded-md border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm font-medium text-neutral-700 transition-colors duration-200 hover:border-neutral-500 hover:bg-neutral-100"
          >
            {animator.showFramePicker ? "Hide Frame Picker" : "Show Frame Picker"}
          </button>
          {animator.showFramePicker ? (
            <FramePickerPanel
              currentFrame={animator.currentFrame}
              onFramePick={animator.onFramePick}
            />
          ) : null}
        </aside>
      </div>
    </section>
  );
}
