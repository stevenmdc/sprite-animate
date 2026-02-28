export const COLUMNS = 4;
export const ROWS = 3;
export const TOTAL_FRAMES = COLUMNS * ROWS;
export const DEFAULT_FPS = 8;

export const SPRITE_FORMATS = [
  {
    id: "sheet_1024x1024",
    label: "1024x1024",
    expectedWidth: 1024,
    expectedHeight: 1024,
    helper: "Full-image 4x3 split (width/4, height/3).",
  },
  {
    id: "sheet_2048x2048",
    label: "2048x2048",
    expectedWidth: 2048,
    expectedHeight: 2048,
    helper: "Full-image 4x3 split (width/4, height/3).",
  },
] as const;

export type SpriteFormat = (typeof SPRITE_FORMATS)[number];
export type SpriteFormatId = SpriteFormat["id"];
