<div align="center">

# dotfolio

**极简黑白动态点阵粒子头像个人主页模板 — 只需把任意图片放进 `public/portrait/`，即可自动生成主页粒子图像。**

[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[English](README.md) · **简体中文**

</div>

---

## 特性

- **拖入即换图（零代码改动）** — 把任意图片（`.png` / `.jpg` / `.jpeg` / `.webp` / `.avif` / `.gif` / `.svg`）放进 `public/portrait/` 即可更换主页粒子图，浏览器标签页图标（Favicon）同步更新，并自动附加内容哈希防止缓存失效。
- **全自动轮廓抠图与等比适配** — 支持任意分辨率和任意宽高比，不会拉伸变形：
  - **透明背景图（PNG / WebP / SVG）**：直接使用图片自身的 Alpha 透明通道；
  - **纯色背景图（白底 / 黑底等）**：自动识别并去除外围纯色背景，同时对边缘做抗锯齿柔化；
  - **满画幅照片 / 插画**：完整保留画面并对四角与边缘做柔和羽化，自然融入背景点阵；
  - **可选自定义遮罩**：如需像素级手工精细抠图，可在同目录额外放置 `<图片名>-mask.png` 或通用 `mask.png`。
- **交互式点阵粒子画布** — 背景点阵以斜向波纹缓缓流动，加载时汇聚成你的头像/插画，静止时柔和闪烁，向下滚动页面时平滑散开回归背景。
- **单文件站点配置** — 修改 `app/site.config.ts` 即可配置名称、简介、网站列表、项目列表、联系方式、友链和 SEO 元信息。
- **自动浅色 / 深色模式与无障碍** — 自动跟随系统 `prefers-color-scheme`，支持 `prefers-reduced-motion` 减弱动态效果。
- **纯静态导出，开箱部署 GitHub Pages** — 内置 GitHub Actions 工作流，自动兼容根路径主页（`username.github.io`）与子路径项目页（`username.github.io/dotfolio`）。

---

## 快速开始

```bash
git clone https://github.com/Nightmizus/dotfolio.git
cd dotfolio
npm install
npm run dev
```

浏览器打开 `http://localhost:3000` 即可预览。

### 1. 更换主页图片

1. 删除 `public/portrait/` 中的示例图片。
2. 将你的图片放入 `public/portrait/`（任意文件名、任意常见格式）。
   - 在 `npm run dev` 运行期间放入或替换图片会自动热更新，无需重启服务；
   - 如果目录中有多张图片，优先选用名为 `portrait.<后缀>` 的文件，否则按文件名排序取第一张。
3. *（可选）* 如需手动指定抠图范围，在同目录放一张灰度遮罩图（白色=前景，黑色=背景），命名为 `<图片名>-mask.png` 或 `mask.png`。

### 2. 修改个人资料与链接

编辑 [`app/site.config.ts`](app/site.config.ts)，按需修改：

- `name`、`roles`、`scrollPrompt`
- `websites`（网站列表）与 `projects`（项目列表）
- `contact`（邮箱与社交链接）
- `friends`（友链）与 `footer`（页脚版权和源码链接）
- `siteUrl` 与 `description`（SEO / 分享卡片信息）

---

## 部署

### GitHub Pages（内置自动部署）

1. 将仓库推送到你的 GitHub（可以是 `<username>.github.io` 或普通项目仓库）。
2. 进入仓库的 **Settings → Pages → Build and deployment**，将 **Source** 选择为 **GitHub Actions**。
3. 推送到 `main` 分支（或在 **Actions** 中手动运行 **Deploy to GitHub Pages**）即可自动发布。

> 小技巧：部署完成后，后续甚至可以直接在 GitHub 网页端替换 `public/portrait/` 中的图片并提交到 `main`，GitHub Actions 会自动重新扫描、构建并更新线上主页。

### 其他静态托管平台（Vercel / Cloudflare Pages / Netlify / Nginx）

执行 `npm run build`，将生成的 `out/` 目录作为静态站点发布即可。

如果部署在子路径下（例如 `https://example.com/home`），构建时传入环境变量：

```bash
NEXT_PUBLIC_BASE_PATH=/home npm run build
```

---

## 目录结构

```text
├── public/
│   ├── favicon.svg              # public/portrait/ 为空时的兜底图标
│   └── portrait/                # 把主页图片（及可选遮罩）放到这里
├── app/
│   ├── site.config.ts           # 站点信息、链接、友链与 SEO 配置
│   ├── dot-background.tsx       # Canvas 点阵粒子渲染组件
│   ├── particle-field.ts        # 点阵排布、波纹算法、等比适配与自动抠图
│   ├── page.tsx                 # 主页视图
│   ├── layout.tsx               # 根布局与动态图标/元数据
│   ├── globals.css              # 黑白极简浅色/深色样式
│   └── portrait.generated.json  # 自动生成的图片清单（无需手改）
├── scripts/
│   ├── portrait-manifest.mjs    # 扫描 public/portrait/ 并计算内容哈希
│   └── dev.mjs                  # 监听 public/portrait/ 并启动 next dev
├── tests/
│   ├── particle-field.test.mjs  # 粒子与自动抠图单元测试
│   └── portrait-manifest.test.mjs
└── .github/workflows/
    └── deploy-pages.yml         # GitHub Pages 自动构建部署
```

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动本地开发服务器并实时监听 `public/portrait/` |
| `npm run build` | 同步图片清单并静态导出到 `out/` |
| `npm run sync:portrait` | 手动重新生成 `app/portrait.generated.json` |
| `npm test` | 运行全部单元测试 |
| `npm run lint` | 运行 ESLint 代码检查 |

## 开源协议

[MIT](LICENSE) © 2026 [Nightmizus](https://github.com/Nightmizus)
