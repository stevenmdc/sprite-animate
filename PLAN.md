# Sprite Animator Plan

Last updated: 2026-02-28

## Goal

Build and maintain a pixel art sprite sheet animator in Next.js + TypeScript + Tailwind + CSS.

## Product Spec (Current)

- Grid: 4 columns x 3 rows (12 total frames)
- Frame sizing: dynamic from uploaded image
  - `frameWidth = floor(imageWidth / 4)`
  - `frameHeight = floor(imageHeight / 3)`
- Current presets: `1024x1024`, `2048x2048`
- Playback: frame-by-frame animation with CSS background strip + RAF frame state

## Current Status

- [x] Drag and drop image upload
- [x] Click to browse upload
- [x] Upload status panel (under upload zone)
- [x] FPS slider (1-60, default 12)
- [x] Play / Pause / Stop controls
- [x] Loop toggle
- [x] Frame picker (1-12)
- [x] Frame counter (`Frame N / 12`)
- [x] Keyboard shortcuts (`Space`, `ArrowLeft`, `ArrowRight`)
- [x] Source grid overlay (4x3) on upload area
- [x] Active frame highlight in source grid
- [x] Rendered frame panel synced with selected/active frame
- [x] Pixel rendering (`image-rendering: pixelated`)
- [x] Neutral desktop-like UI styling with transitions

## Implemented Architecture

- `app/page.tsx`
- `app/globals.css`
- `components/ui/SpriteCanvas.tsx`
- `components/ui/sprite-animator/useSpriteAnimator.ts`
- `components/ui/sprite-animator/utils.ts`
- `components/ui/sprite-animator/constants.ts`
- `components/ui/sprite-animator/types.ts`
- `components/ui/sprite-animator/UploadDropzone.tsx`
- `components/ui/sprite-animator/PreviewPanel.tsx`
- `components/ui/sprite-animator/PlaybackControlsPanel.tsx`
- `components/ui/sprite-animator/ControlsPanel.tsx`
- `components/ui/sprite-animator/FramePickerPanel.tsx`

## Next Recommendations (Added)

- [ ] Add export output: GIF/MP4 from current animation settings
- [ ] Add toggle: `Show full image` / `Show used 4x3 area only`
- [ ] Add strict validation mode: require clean divisibility by `4x3` with explicit error message

## Additional Improvements (Optional)

- [ ] Add sample sprite sheet presets button
- [ ] Add unit tests for frame math and mapping consistency
- [ ] Add e2e tests for upload + frame picker + playback controls

## Run

```bash
npm install
npm run dev
```

## Verification Checklist

- Upload `1024x1024` and verify full-image 4x3 split renders correctly
- Upload `2048x2048` and verify bottom row is included
- Confirm source grid highlight matches rendered frame
- Confirm frame picker updates rendered frame accurately
- Confirm play/pause/stop and loop behavior
- Confirm keyboard shortcuts work outside text inputs
