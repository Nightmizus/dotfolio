<div align="center">

# dotfolio

**A minimalist full-viewport monochrome opening screen with an animated dot-matrix particle portrait — drop any image into `public/portrait/` to make it yours.**

[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**English** · [简体中文](README.zh-CN.md)

</div>

---

## Features

- **Drop-in Portrait Replacement** — Place any image (`.png`, `.jpg`, `.jpeg`, `.webp`, `.avif`, `.gif`, `.svg`) into `public/portrait/` with zero code changes. Favicon & Apple touch icon sync automatically with content-hash cache busting.
- **Automatic Silhouette & Aspect-Ratio Adaptation** — Works out of the box with any resolution or aspect ratio:
  - **Transparent images (PNG / WebP / SVG)**: uses the image's alpha channel directly.
  - **Solid / uniform backgrounds**: automatically detects and removes border-connected backdrops with anti-aliased edge smoothing.
  - **Full-bleed photos**: keeps the entire frame with softly feathered rounded edges so it blends naturally into the dot field.
  - **Optional manual mask**: drop `<name>-mask.png` or `mask.png` alongside your image if you want pixel-exact custom cutouts.
- **Interactive Dot-Matrix Canvas** — Background dots drift in curved diagonal waves, assemble into your portrait on load, and subtly twinkle while idle.
- **Pure Hero Opening Screen** — Minimal full-viewport hero layout (`name` + `roles` + dot-matrix portrait) with a single tiny config file (`app/site.config.ts`). Easy to use as-is or extend with your own sections below.
- **Light & Dark Monochrome Theme** — Follows system `prefers-color-scheme` and respects `prefers-reduced-motion`.
- **Static Export Ready** — Builds into pure static HTML/CSS/JS (`out/`), deployable on any static host or server (with optional `NEXT_PUBLIC_BASE_PATH` support).

---

## Quick Start

```bash
git clone https://github.com/Nightmizus/dotfolio.git
cd dotfolio
npm install
npm run dev
```

Open `http://localhost:3000`.

### 1. Replace the Portrait Image

1. Delete the demo files inside `public/portrait/`.
2. Drop your own image into `public/portrait/` (any filename, any supported format).
   - While running `npm run dev`, the dev watcher detects the change immediately and updates the page live.
   - If you keep multiple images in `public/portrait/`, a file named `portrait.<ext>` takes priority; otherwise the first image in alphabetical order is used.
3. *(Optional)* Add a grayscale cutout mask (`white = foreground`, `black = background`) named `<your-image-name>-mask.png` or `mask.png` in the same folder.

### 2. Edit the Title & Subtitle

Open [`app/site.config.ts`](app/site.config.ts) and update `name`, `roles`, `siteUrl`, and `description`.

---

## Deployment

Run `npm run build` and serve the generated `out/` directory on any static host (Vercel, Cloudflare Pages, Netlify, Nginx, etc.).

If deploying under a subpath (e.g. `https://example.com/home`), set:

```bash
NEXT_PUBLIC_BASE_PATH=/home npm run build
```

---

## Project Structure

```text
├── public/
│   ├── favicon.svg              # Fallback icon if public/portrait/ is empty
│   └── portrait/                # Drop your image (and optional mask) here
├── app/
│   ├── site.config.ts           # Title, subtitle, and SEO metadata config
│   ├── dot-background.tsx       # Canvas particle renderer & theme/motion listeners
│   ├── particle-field.ts        # Lattice math, waves, contain-fit, auto-masking
│   ├── page.tsx                 # Full-viewport opening screen
│   ├── layout.tsx               # Root layout & dynamic favicon/metadata
│   ├── globals.css              # Monochrome light/dark stylesheet
│   └── portrait.generated.json  # Auto-generated manifest (do not edit manually)
├── scripts/
│   ├── portrait-manifest.mjs    # Scans public/portrait/ & computes content hashes
│   └── dev.mjs                  # Watches public/portrait/ + launches next dev
└── tests/
    ├── particle-field.test.mjs  # Particle physics, containRect & auto-masking tests
    └── portrait-manifest.test.mjs
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Watch `public/portrait/` and start the Next.js dev server |
| `npm run build` | Sync portrait manifest and export static site to `out/` |
| `npm run sync:portrait` | Manually regenerate `app/portrait.generated.json` |
| `npm test` | Run unit tests (`particle-field` and `portrait-manifest`) |
| `npm run lint` | Run ESLint |

## License

[MIT](LICENSE) © 2026 [Nightmizus](https://github.com/Nightmizus)
