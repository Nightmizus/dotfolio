import type { NextConfig } from "next";
import { syncPortraitManifest } from "./scripts/portrait-manifest.mjs";

syncPortraitManifest();

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  devIndicators: false,
  allowedDevOrigins: process.env.DEV_PREVIEW_HOSTS?.split(","),
  output: "export",
  trailingSlash: true,
  basePath: basePath || undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
