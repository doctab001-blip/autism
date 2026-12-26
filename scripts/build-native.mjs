// Builds the static bundle (./out) that the iOS/Android wrapper ships.
// The web-only metadata routes (manifest, robots, sitemap) can't be statically exported together
// with Cache Components and aren't needed inside the app, so they are set aside for the build
// and always restored afterwards.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

const aside = [".native-build-aside"];
const files = ["manifest.ts", "robots.ts", "sitemap.ts"].map((f) => join("src", "app", f));
mkdirSync(aside[0], { recursive: true });
const moved = [];
try {
  for (const f of files) {
    if (existsSync(f)) {
      const to = join(aside[0], f.replaceAll("/", "__"));
      renameSync(f, to);
      moved.push([to, f]);
    }
  }
  const result = spawnSync("npx", ["next", "build"], {
    stdio: "inherit",
    env: { ...process.env, NATIVE_BUILD: "1" },
    shell: process.platform === "win32",
  });
  process.exitCode = result.status ?? 1;
  // The app ships its files on the device, so the website's service worker is left out.
  rmSync(join("out", "sw.js"), { force: true });
} finally {
  for (const [from, to] of moved) renameSync(from, to);
}
