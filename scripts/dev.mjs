import { spawn } from "node:child_process";
import { existsSync, mkdirSync, watch } from "node:fs";
import { resolve } from "node:path";
import { syncPortraitManifest } from "./portrait-manifest.mjs";

const rootDir = process.cwd();
const portraitDir = resolve(rootDir, "public", "portrait");

if (!existsSync(portraitDir)) {
  mkdirSync(portraitDir, { recursive: true });
}

const logManifest = (prefix) => {
  const manifest = syncPortraitManifest(rootDir);
  console.log(
    `${prefix} src=${manifest.src ?? "none"} mask=${manifest.maskSrc ?? "auto"} icon=${manifest.iconSrc}`,
  );
};

logManifest("[portrait]");

let debounceTimer = null;
const watcher = watch(portraitDir, () => {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    try {
      logManifest("[portrait updated]");
    } catch (error) {
      console.error("[portrait] failed to sync manifest:", error);
    }
  }, 120);
});

const nextBin = resolve(
  rootDir,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "next.cmd" : "next",
);

const child = spawn(nextBin, ["dev", ...process.argv.slice(2)], {
  stdio: "inherit",
  cwd: rootDir,
});

const shutdown = (signal) => {
  watcher.close();
  if (!child.killed) child.kill(signal);
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

child.on("exit", (code) => {
  watcher.close();
  process.exit(code ?? 0);
});
