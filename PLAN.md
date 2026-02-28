# Sprite Animator Plan

Last updated: 2026-02-28

## Goal

Build and maintain a pixel art sprite sheet animator in Next.js + TypeScript + Tailwind + CSS.

## Product Spec (Current)

- Grid: 4 columns x 3 rows (12 total frames)
- Frame sizing: dynamic from uploaded image
  - `frameWidth = floor(imageWidth / 4)`
  - `frameHeight = floor(imageHeight / 3)`
- Presets: `1024x1024`, `2048x2048`
- Playback speed: 1-60 FPS, default `8`
- Playback engine: frame progression via RAF + strip-based render

## Current Status

- [x] Drag and drop image upload
- [x] Click to browse upload
- [x] Upload status panel (under upload zone)
- [x] FPS slider (1-60)
- [x] Play / Pause / Stop controls
- [x] Loop toggle
- [x] Frame picker (1-12)
- [x] Frame picker visibility toggle (`Show/Hide Frame Picker`)
- [x] Frame counter (`Frame N / 12`)
- [x] Keyboard shortcuts (`Space`, `ArrowLeft`, `ArrowRight`)
- [x] Source grid overlay (4x3) on upload area
- [x] Active frame highlight in source grid
- [x] Rendered frame panel synced with selected/active frame
- [x] Pixel rendering (`image-rendering: pixelated`)
- [x] Neutral desktop-like UI styling with transitions
- [x] Strict validation mode for sprite dimensions (`4x3` divisibility)
- [x] Source display toggle (`Show full image` / `Show used 4x3 area only`)
- [x] Export GIF
- [x] Export MP4 with WebM fallback when MP4 codec is unavailable

## Implemented Architecture

- `app/page.tsx`
- `app/globals.css`
- `components/ui/SpriteCanvas.tsx`
- `components/ui/sprite-animator/constants.ts`
- `components/ui/sprite-animator/types.ts`
- `components/ui/sprite-animator/utils.ts`
- `components/ui/sprite-animator/useSpriteAnimator.ts`
- `components/ui/sprite-animator/UploadDropzone.tsx`
- `components/ui/sprite-animator/PreviewPanel.tsx`
- `components/ui/sprite-animator/PlaybackControlsPanel.tsx`
- `components/ui/sprite-animator/ControlsPanel.tsx`
- `components/ui/sprite-animator/FramePickerPanel.tsx`
- `types/gifenc.d.ts`

## Roadmap

### Completed Now

- [x] Add strict validation mode for sprite dimensions
- [x] Add source display toggle
- [x] Add export output (GIF + MP4/WebM)

### Next

- [ ] Persist user settings in `localStorage`
  - FPS
  - loop state
  - selected preset
  - frame picker visibility
  - strict validation mode
  - source display mode
- [ ] Add timeline scrubber for frame navigation
- [ ] Add sample sprite sheet loader for quick testing

### Later

- [ ] Unit tests for frame math and rendering mapping
- [ ] E2E tests for upload + playback + keyboard shortcuts
- [ ] Performance pass for large sprite sheets (memory and responsiveness)

## Run

```bash
npm install
npm run dev
```

## Verification Checklist

- Upload `1024x1024` and verify 12 frames map correctly
- Upload `2048x2048` and verify bottom row is included
- Confirm source highlight matches rendered frame
- Confirm `Show/Hide Frame Picker` button works
- Confirm strict mode blocks non-divisible dimensions
- Confirm `Source display` toggle changes full vs used view
- Confirm GIF export downloads and loops correctly
- Confirm MP4 export works or falls back to WebM with clear status
- Confirm play/pause/stop and loop behavior
- Confirm default FPS is `8`
- Confirm keyboard shortcuts work outside text inputs
