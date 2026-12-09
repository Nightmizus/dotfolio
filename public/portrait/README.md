# `public/portrait/`

Drop any image into this folder to change the homepage dot-matrix portrait and site icon — no code changes required.

把你想展示在主页上的图片放进这个目录即可更换主页点阵图像与站点图标，无需修改任何代码。

## Rules / 使用说明

- **Formats / 支持格式**: `.png`, `.jpg`, `.jpeg`, `.webp`, `.avif`, `.gif`, `.svg` (any filename, any aspect ratio).
- **Selection / 选择规则**: If multiple images exist, `portrait.<ext>` takes priority; otherwise the first image in alphabetical order is used.
- **Auto Masking / 自动抠图**:
  - Transparent PNG / WebP / SVG → uses the image's alpha channel directly.
  - Solid / uniform background → automatically removes border-connected background.
  - Full-bleed photo → keeps the full frame with softly feathered rounded edges.
  - Optional custom mask → place `<image-name>-mask.png` or `mask.png` (`white = foreground`, `black = background`) in this folder.
