import { SPRITE_FORMATS, type SpriteFormatId } from "./constants";

type ControlsPanelProps = {
  spriteFormatId: SpriteFormatId;
  selectedFormatHelper: string;
  fps: number;
  onPresetChange: (formatId: SpriteFormatId) => void | Promise<void>;
  onFpsChange: (fps: number) => void;
};

export default function ControlsPanel({
  spriteFormatId,
  selectedFormatHelper,
  fps,
  onPresetChange,
  onFpsChange,
}: ControlsPanelProps) {
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-700" htmlFor="sprite-format">
          Sprite sheet preset
        </label>
        <select
          id="sprite-format"
          value={spriteFormatId}
          onChange={(event) => {
            onPresetChange(event.target.value as SpriteFormatId);
          }}
          className="w-full rounded-md border border-neutral-300 bg-white px-2 py-2 text-sm text-neutral-800 transition-colors duration-200 hover:border-neutral-500 focus:border-neutral-600 focus:outline-none"
        >
          {SPRITE_FORMATS.map((format) => (
            <option key={format.id} value={format.id}>
              {format.label}
            </option>
          ))}
        </select>
        <p className="font-mono text-xs text-neutral-600">{selectedFormatHelper}</p>
      </div>

      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-neutral-700" htmlFor="fps">
          FPS
        </label>
        <span className="font-mono text-sm text-neutral-800">{fps} fps</span>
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
  );
}
