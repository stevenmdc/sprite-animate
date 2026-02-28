export type FrameMetrics = {
  frameWidth: number;
  frameHeight: number;
  stripWidth: number;
  usableWidth: number;
  usableHeight: number;
};

export type ImageSize = {
  width: number;
  height: number;
};

export type UploadStatus =
  | { kind: "idle"; text: string }
  | { kind: "ok"; text: string }
  | { kind: "warning"; text: string }
  | { kind: "error"; text: string };

export type SourceDisplayMode = "full" | "used";

export type GridCompatibility = {
  isExact: boolean;
  widthRemainder: number;
  heightRemainder: number;
};
