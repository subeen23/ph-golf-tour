#!/usr/bin/env node
/**
 * Static export build for the Capacitor Android shell (and any static host).
 *
 *   npm run build:static   →   NEXT_EXPORT=1 next build   →   out/
 *
 * PH Golf Tour has no server-only API routes, so the static export is a plain
 * `NEXT_EXPORT=1 next build` (output: "export", trailingSlash: true). This
 * wrapper clears a stale out/, runs the build and verifies the files the APK
 * and PWA depend on (index.html, manifest, icons, course photos).
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "out");

const REQUIRED_OUTPUT = [
  "index.html",
  "404.html",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
  "icon-1024.png",
  "apple-touch-icon.png",
  "icon-maskable-192.png",
  "icon-maskable-512.png",
  "images/clark.jpg",
  "images/tagaytay.webp",
  "images/cebu.jpg",
];

function log(message) {
  console.log(`[build-static] ${message}`);
}

let exitCode = 1;

if (fs.existsSync(outDir)) {
  log("Removing previous out/ …");
  fs.rmSync(outDir, { recursive: true, force: true });
}

const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
if (!fs.existsSync(nextBin)) {
  log("node_modules/next is missing — run `npm install` first.");
  process.exitCode = 1;
} else {
  log("Running `next build` with NEXT_EXPORT=1 (output: export, trailingSlash: true)…");
  const result = spawnSync(process.execPath, [nextBin, "build"], {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      NODE_ENV: "production",
      NEXT_EXPORT: "1",
    },
  });

  if (result.error) {
    log(`Failed to start next build: ${result.error.message}`);
    exitCode = 1;
  } else if (result.status !== 0) {
    log(`next build exited with code ${result.status ?? "unknown"}`);
    exitCode = result.status ?? 1;
  } else if (!fs.existsSync(outDir)) {
    log("next build finished but out/ was not created.");
    exitCode = 1;
  } else {
    const missing = REQUIRED_OUTPUT.filter((file) => !fs.existsSync(path.join(outDir, file)));
    if (missing.length) {
      log(`Static export is missing expected files: ${missing.join(", ")}`);
      exitCode = 1;
    } else {
      const entries = fs.readdirSync(outDir).length;
      log(`Static export OK → out/ (${entries} top-level entries). Ready for \`npx cap sync android\`.`);
      exitCode = 0;
    }
  }
}

process.exitCode = exitCode;
