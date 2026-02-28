import type { CSSProperties } from "react";

type PreviewPanelProps = {
  previewStyle: CSSProperties | undefined;
  previewAspectRatio: string;
};

export default function PreviewPanel({ previewStyle, previewAspectRatio }: PreviewPanelProps) {
  return (
    <div>
      <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-700">Rendered Frame</h2>
      <div className="mt-3 flex justify-center rounded-lg border border-neutral-300 bg-neutral-100 p-3">
        <div className="w-full max-w-64">
          <div
            className="w-full rounded border border-neutral-400 bg-neutral-200"
            style={{ ...previewStyle, imageRendering: "pixelated", aspectRatio: previewAspectRatio }}
          />
        </div>
      </div>
    </div>
  );
}
