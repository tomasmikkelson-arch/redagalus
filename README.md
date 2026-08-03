# RedaGalus

A fast, lightweight online photo editor for quick everyday visual edits — built for social media specialists, content managers, small business owners, and anyone who needs to crop, annotate, blur, or resize a photo without opening a heavy design tool.

**Live app:** https://tomasmikkelson-arch.github.io/redagalus/

> Images are processed **entirely in your browser**. Nothing you upload is ever sent to a server.

## Product concept

RedaGalus is not trying to replace Photoshop, Canva, or Figma. It gives you a focused set of ~10 reliable tools — crop, resize, text, brush, eraser, shapes, blur/pixelate, transform, and rounded corners — wrapped in a modern, desktop-first interface inspired by professional creative software, but far simpler to learn.

Typical flow: open RedaGalus → drag in a photo → make quick edits → export as PNG/JPG/WebP → done. No sign-up, no account, no cloud project.

## Main features

- **Upload** via file picker or drag-and-drop (PNG, JPG, JPEG, WebP)
- **Select & Move** — select, drag, resize, and rotate any object
- **Hand / Pan** — mouse-wheel zoom (cursor-focused), Space+drag panning, Fit/Actual-size/Center commands
- **Crop** — real interactive crop boundary with Apply/Cancel, tracked in Undo history
- **Text** — IText editing with font, size, weight, color, alignment, and opacity controls
- **Brush** — freehand drawing with adjustable color, size, and opacity
- **Eraser** — real destination-out raster erasing on the photo layer (see "Simplifications" below)
- **Shapes** — rectangle, ellipse, line, and arrow, with fill/stroke/corner-radius controls
- **Blur / Pixelate** — draw a region over faces, phone numbers, addresses, or plates and apply pixelation or a box blur
- **Transform** — rotate 90°, flip horizontal/vertical, custom resize, brightness/contrast/saturation, reset
- **Rounded corners** — live corner-radius preview with correct transparent PNG export
- **Layers, Undo/Redo, and History** panels
- **Social media presets** — Instagram Square/Portrait/Story, Facebook Landscape, YouTube Thumbnail, Telegram Landscape, plus custom size, with Fit/Fill/Stretch handling
- **Export** — PNG, JPEG, and WebP, with quality, custom output size, transparent background, and file naming
- **Local project save/open** — a `.redagalus.json` project file you can re-open later (no cloud, no account)
- Full keyboard shortcuts, a Quick Guide, and a Keyboard Shortcuts reference (Help menu)

## Privacy

"Images are processed locally in your browser and are not uploaded to a server." RedaGalus has no backend, no database, no authentication, and no analytics. All editing (including crop, blur, eraser, and export) happens on `<canvas>` elements in your own browser tab.

## Technology stack

- **React 19 + TypeScript** — component architecture with strict typing
- **Vite** — dev server and static production build (perfect fit for GitHub Pages)
- **Zustand** — small, dependency-light UI/editor state store
- **Fabric.js v7** — canvas object model (selection, transforms, text, shapes, filters). Chosen over a raw `<canvas>` implementation because it already solves object selection, transform handles, text editing, and serialization reliably, letting the MVP focus on the editing tools themselves rather than re-building canvas interaction primitives.
- **CSS Modules** — scoped, dependency-free styling using the RedaGalus design tokens (no Tailwind runtime needed for a UI this size). The token set (color, radius, shadow, typography) is reworked after monday.com's open-source **Vibe Design System**: a `#0073EA` interactive blue, neutral cool-gray surfaces, generous 8/12/20px radii, and soft diffused shadows.
- Hand-built SVG icon set (single consistent stroke style, no external icon library)

All image processing (crop, eraser, blur/pixelate, filters, export) runs through the browser's 2D canvas APIs — no server-side or AI image processing of any kind.

## Local installation

```bash
git clone https://github.com/tomasmikkelson-arch/redagalus.git
cd redagalus
npm install
```

### Development

```bash
npm run dev
```

### Production build

```bash
npm run build
npm run preview   # optional: serve the production build locally
```

## Project structure

```
src/
  components/        # Reusable UI: MenuBar, Toolbar, CanvasWorkspace, RightPanel
                      #  (Properties/Layers/History tabs), StatusBar, Modal system,
                      #  Tooltip, Button, icon set
  lib/
    engine/           # EditorEngine — the Fabric.js canvas wrapper: import, tools,
                      #  crop, eraser, blur/pixelate, transform, history, export
    presets.ts        # Social media size presets
    tools.ts          # Left toolbar tool definitions
  store/
    editorStore.ts    # Zustand store — UI/editor state (not the canvas itself)
  types/              # Shared TypeScript types
  hooks/              # Keyboard shortcuts
```

The canvas/editing logic is deliberately kept out of React components — `EditorEngine` is a plain class that owns the Fabric.js `Canvas` instance and mutates the Zustand store; components only read state and call engine methods. This keeps the architecture extensible for future tools without turning components into giant stateful blobs.

## Deployment (GitHub Pages)

RedaGalus deploys via a GitHub Actions workflow (`.github/workflows/deploy.yml`) that:

1. Checks out the repository
2. Sets up Node.js 20
3. Installs dependencies with `npm ci`
4. Runs `npm run build`
5. Uploads the `dist/` folder as a Pages artifact
6. Deploys it to GitHub Pages

The Vite `base` is set to `/redagalus/` in `vite.config.ts` to match the project's Pages subpath (`https://tomasmikkelson-arch.github.io/redagalus/`). The repository's **Settings → Pages → Source** is set to **GitHub Actions**.

### Connecting a custom domain later

1. Go to **Settings → Pages** in the GitHub repository and enter your domain under "Custom domain". GitHub will create a `CNAME` file in the repository automatically once verified (do not create one manually without an actual domain).
2. Add the DNS records GitHub shows you — typically an `A`/`ALIAS`/`ANAME` record (for an apex domain) or a `CNAME` record (for a subdomain like `app.example.com`) pointing at `tomasmikkelson-arch.github.io`.
3. Once DNS propagates, enable **Enforce HTTPS** in the same Pages settings screen — GitHub provisions the certificate automatically.
4. Update `base` in `vite.config.ts` from `/redagalus/` to `/` (a custom root domain is served from the site root, not a subpath), then rebuild and redeploy.

## Known MVP limitations

- **Eraser** operates on the base photo's raster data (a masked/compositing approach: the photo is converted to an in-memory canvas element and erased with `destination-out` compositing). It does not erase individual vector objects (text, shapes) — those are removed with Delete instead, which is the more predictable interaction for vector layers anyway.
- **Resizing after a 90°/270° rotation** uses the pre-rotation width/height axes for the resize inputs; for pixel-perfect resizing, resize before rotating.
- **History panel** shows a simplified, linear list of recent actions (labels only, not a branching tree) — Undo/Redo themselves are fully functional and reliable, which was prioritized over a complete visual history graph.
- **Local project save** uses a downloadable `.redagalus.json` file (or re-opening one via File → Open saved project) rather than browser-persisted autosave.
- **Blur** uses a dependency-free box-blur implementation (two-pass horizontal/vertical average) rather than a true Gaussian blur — visually similar, slightly less smooth falloff at high intensities.
- Mobile/narrow-screen layouts show the same interface in a best-effort compact mode; RedaGalus is designed and tested primarily for desktop widths (1024px+).

## Future improvement ideas

- Multi-select and align/distribute tools
- More font choices and Google Fonts loading
- A true Gaussian/stack blur filter
- Non-destructive adjustment layers
- Autosave to IndexedDB with a "restore last session" prompt
- Additional shape tools (polygon, star) and a pen/path tool

## License

This project is provided as-is for the RedaGalus product.
