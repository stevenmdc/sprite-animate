import { SPRITE_FORMATS, type SpriteFormatId } from "./constants";

type ControlsPanelProps = {
  spriteFormatId: SpriteFormatId;
  fps: number;
  statusText: string;
  statusTone: string;
  exportStatus: string;
  isExportingGif: boolean;
  isExportingVideo: boolean;
  hasSprite: boolean;
  onPresetChange: (formatId: SpriteFormatId) => void | Promise<void>;
  onFpsChange: (fps: number) => void;
  onExportGif: () => void | Promise<void>;
  onExportVideo: () => void | Promise<void>;
};

export default function ControlsPanel({
  spriteFormatId,
  fps,
  statusText,
  statusTone,
  exportStatus,
  isExportingGif,
  isExportingVideo,
  hasSprite,
  onPresetChange,
  onFpsChange,
  onExportGif,
  onExportVideo,
}: ControlsPanelProps) {
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <div className="space-y-2">
          <label className="text-xs font-medium text-neutral-700" htmlFor="sprite-format">
            Sprite sheet preset
          </label>
          <select
            id="sprite-format"
            value={spriteFormatId}
            onChange={(event) => {
              onPresetChange(event.target.value as SpriteFormatId);
            }}
            className="w-full rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm text-neutral-800 transition-colors duration-200 hover:border-neutral-500 focus:border-neutral-600 focus:outline-none"
          >
            {SPRITE_FORMATS.map((format) => (
              <option key={format.id} value={format.id}>
                {format.label}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-lg border border-neutral-300 bg-neutral-50 px-2 py-1.5 text-xs">
          <span className="font-mono text-xs text-neutral-500">STATUS</span>
          <p className={`font-medium ${statusTone}`}>{statusText}</p>
        </div>

        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-neutral-700" htmlFor="fps">
            FPS
          </label>
          <span className="font-mono text-xs text-neutral-800">{fps} fps</span>
        </div>
        <input
          id="fps"
          type="range"
          min={1}
          max={60}
          value={fps}
          onChange={(event) => onFpsChange(Number(event.target.value))}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-neutral-200 accent-neutral-700"
        />
      </div>

      <div className="space-y-2 rounded-md border border-neutral-300 bg-neutral-50 px-2 py-1.5">
        <p className="text-xs font-medium text-neutral-700">Export</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onExportGif}
            disabled={!hasSprite || isExportingGif || isExportingVideo}
            className="flex-1 rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-xs font-medium text-neutral-700 transition-colors duration-200 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isExportingGif ? "Exporting..." : "Export GIF"}
          </button>
          <button
            type="button"
            onClick={onExportVideo}
            disabled={!hasSprite || isExportingGif || isExportingVideo}
            className="flex-1 rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-xs font-medium text-neutral-700 transition-colors duration-200 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isExportingVideo ? "Recording..." : "Export MP4"}
          </button>
        </div>
        {exportStatus ? <p className="text-xs text-neutral-600">{exportStatus}</p> : null}
      </div>
    </div>
  );
}
