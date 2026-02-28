import { TOTAL_FRAMES } from "./constants";
import { frameLabel } from "./utils";

type FramePickerPanelProps = {
  currentFrame: number;
  onFramePick: (frame: number) => void;
};

export default function FramePickerPanel({ currentFrame, onFramePick }: FramePickerPanelProps) {
  return (
    <div className="rounded-xl border border-neutral-300 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-neutral-700">Frame Picker</span>
        <span className="font-mono text-sm text-neutral-700">{frameLabel(currentFrame)}</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: TOTAL_FRAMES }).map((_, frame) => (
          <button
            key={frame}
            type="button"
            onClick={() => onFramePick(frame)}
            className={`rounded-md border px-3 py-2 text-sm font-medium transition-all duration-200 ${
              currentFrame === frame
                ? "border-neutral-700 bg-neutral-700 text-white"
                : "border-neutral-300 bg-neutral-50 text-neutral-700 hover:border-neutral-500 hover:bg-neutral-100"
            }`}
          >
            {frame + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
