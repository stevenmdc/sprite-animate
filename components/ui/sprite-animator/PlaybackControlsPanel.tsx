type PlaybackControlsPanelProps = {
  hasSprite: boolean;
  loop: boolean;
  onLoopChange: (loop: boolean) => void;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
};

export default function PlaybackControlsPanel({
  hasSprite,
  loop,
  onLoopChange,
  onPlay,
  onPause,
  onStop,
}: PlaybackControlsPanelProps) {
  return (
    <div className="space-y-2 rounded-lg border border-neutral-300 bg-white p-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPlay}
          className="flex-1 rounded-md border border-neutral-300 bg-neutral-800 px-2 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!hasSprite}
        >
          Play
        </button>
        <button
          type="button"
          onClick={onPause}
          className="flex-1 rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!hasSprite}
        >
          Pause
        </button>
        <button
          type="button"
          onClick={onStop}
          className="flex-1 rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!hasSprite}
        >
          Stop
        </button>
      </div>

      <label className="flex items-center justify-between rounded-md border border-neutral-300 bg-neutral-50 px-2 py-1.5">
        <span className="text-xs font-medium text-neutral-700">Loop</span>
        <input
          type="checkbox"
          checked={loop}
          onChange={(event) => onLoopChange(event.target.checked)}
          className="h-4 w-4 cursor-pointer accent-neutral-700"
        />
      </label>

      <div className="rounded-md border border-neutral-300 bg-neutral-50 px-2 py-1.5 text-[11px] text-neutral-600">
        <p>
          <span className="font-mono text-neutral-800">Space</span> play/pause
        </p>
        <p>
          <span className="font-mono text-neutral-800">Left / Right</span> prev/next frame
        </p>
      </div>
    </div>
  );
}
