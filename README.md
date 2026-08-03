# RedaGalus

RedaGalus is a focused, lightweight browser image editor for quick social-media and business graphics. It runs locally with no account, backend, analytics, or uploads.

**Public app:** https://tomasmikkelson-arch.github.io/redagalus/

## Document model

The editor explicitly separates three states:

- **No document:** import and New project are available; editing and export controls are disabled.
- **Blank document:** a fixed-size white artboard supports text, vector shapes, brush drawing, layers, history, and export.
- **Image document:** an imported PNG, JPEG, or WebP becomes the protected base raster layer and enables crop, raster eraser, blur/pixelate, adjustments, transforms, and rounded corners.

The neutral dotted pasteboard is viewport-only. Zoom and pan never change document coordinates, and exports are clipped to the artboard dimensions.

## Identity and UX

The semantic token system uses RedaGalus purple `#8A31EF` as its interactive accent, near-black `#191919` for contrast, and restrained orange `#FF6016` and lime `#CAFC01` details. Controls have visible disabled, hover, active, and keyboard-focus states.

## Tools

Select/move, hand/pan, crop, editable text, brush, raster eraser, rectangle/ellipse/line/arrow, blur/pixelate regions, rotate/flip/resize and image adjustments, rounded corners, layers, and undo/redo. PNG, JPEG, and WebP export honors exact locked or unlocked dimensions. RedaGalus project JSON files preserve the artboard and Fabric object data and are validated when reopened.

The eraser and pixel operations intentionally affect only the base raster image; vector objects should be selected and deleted. Project files use the current version-1 schema. Very large uploads are rejected above 30 MB to protect browser memory.

## Development

```bash
npm ci
npm run dev
npm run lint
npm run build
npm test
npm run test:e2e
npm run preview
```

The stack is React 19, TypeScript, Vite, Fabric.js 7, Zustand, CSS Modules, and Playwright. Editor document operations live in `src/lib/engine/EditorEngine.ts`; Zustand holds synchronized UI/document metadata.

## Deployment

`.github/workflows/validate.yml` validates pull requests and pushes. `.github/workflows/deploy.yml` installs, lints, tests, builds, and publishes the `dist` artifact to GitHub Pages from `main` or by manual dispatch. Vite uses the `/redagalus/` base path.

## Privacy

All decoding, editing, project serialization, and export happen in the current browser tab. No image is transmitted by RedaGalus.

## Current limitations

- Raster edits are destructive, though undo/redo snapshots restore them during the current session.
- The editor is desktop-first (1024 px and wider); narrow screens retain file actions but have reduced working room.
- Region blur is a dependency-free box blur rather than a Gaussian blur.
- There is no cloud persistence or browser autosave; save a local project file for longer-term work.
