<div align="center">

# dotfolio

**A minimalist monochrome personal homepage with an animated dot-matrix particle portrait — drop any image into `public/portrait/` to make it yours.**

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
- **Interactive Dot-Matrix Canvas** — Background dots drift in curved diagonal waves, assemble into your portrait on load, subtly twinkle while idle, and disperse smoothly as you scroll.
- **Single-File Content Config** — Edit `app/site.config.ts` to customize your name, bio, websites, projects, contact links, friends, and SEO metadata.
- **Light & Dark Monochrome Theme** — Follows system `prefers-color-scheme` and respects `prefers-reduced-motion`.
- **Static Export & Zero-Config GitHub Pages** — Builds into pure static HTML/CSS/JS (`out/`), automatically handles project-page `basePath`, and ships with a ready-to-use GitHub Actions Pages workflow.

---

## Quick Start

```bash
git clone https://github.com/Nightmizus/dotfolio.git
cd dotfolio
npm install
npm run dev
```

Open `http://localhost:3000`.

### 1. Replace the Homepage Portrait

1. Delete the demo files inside `public/portrait/`.
2. Drop your own image into `public/portrait/` (any filename, any supported format).
   - While running `npm run dev`, the dev watcher detects the change immediately and updates the page live.
   - If you keep multiple images in `public/portrait/`, a file named `portrait.<ext>` takes priority; otherwise the first image in alphabetical order is used.
3. *(Optional)* Add a grayscale cutout mask (`white = foreground`, `black = background`) named `<your-image-name>-mask.png` or `mask.png` in the same folder.

### 2. Edit Your Profile & Links

Open [`app/site.config.ts`](app/site.config.ts) and update:

- `name`, `roles`, `scrollPrompt`
- `websites` and `projects`
- `contact` (`email`, `socials`)
- `friends` and `footer`
- `siteUrl` and `description` for Open Graph / Twitter metadata

---

## Deployment

### GitHub Pages (Included Workflow)

1. Push your repository to GitHub (either as `<username>.github.io` or as a project repository like `<username>/dotfolio`).
2. Go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. Push to `main` (or trigger **Deploy to GitHub Pages** manually under **Actions**).

The workflow in [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) automatically:
- scans `public/portrait/` via `scripts/portrait-manifest.mjs`,
- detects the correct `base_path` (works for root Pages, project Pages, and custom domains),
- runs `npm run build` to export static files into `out/`, and
- publishes to GitHub Pages.

> Tip: You can even swap your homepage image directly from the GitHub web UI by replacing the file in `public/portrait/` and committing to `main` — GitHub Actions will rebuild and deploy automatically.

### Any Static Host (Vercel, Cloudflare Pages, Netlify, Nginx)

Run `npm run build` and serve the generated `out/` directory.

If deploying under a subpath (e.g. `https://example.com/home`), set:

```bash
NEXT_PUBLIC_BASE_PATH=/home npm run build
```

---

## Project Structure

```text
├── public/
│   ├── favicon.svg              # Fallback icon if public/portrait/ is empty
│   └── portrait/                # Drop your homepage image (and optional mask) here
├── app/
│   ├── site.config.ts           # Profile, links, contact, friends, and SEO config
│   ├── dot-background.tsx       # Canvas particle renderer & theme/motion listeners
│   ├── particle-field.ts        # Lattice math, waves, contain-fit, auto-masking
│   ├── page.tsx                 # Homepage layout
│   ├── layout.tsx               # Root layout & dynamic favicon/metadata
│   ├── globals.css              # Monochrome light/dark stylesheet
│   └── portrait.generated.json  # Auto-generated manifest (do not edit manually)
├── scripts/
│   ├── portrait-manifest.mjs    # Scans public/portrait/ & computes content hashes
│   └── dev.mjs                  # Watches public/portrait/ + launches next dev
├── tests/
│   ├── particle-field.test.mjs  # Particle physics, containRect & auto-masking tests
│   └── portrait-manifest.test.mjs
└── .github/workflows/
    └── deploy-pages.yml         # Automated GitHub Pages deployment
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
