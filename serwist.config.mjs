// Runs after `next build` (see package.json) and writes public/sw.js. Works with Turbopack.
import { randomUUID } from "node:crypto";
import { readdirSync } from "node:fs";
import { dirname, sep } from "node:path";
import { serwist } from "@serwist/next/config";

// The pages are listed from the source, not from the build output: hosts such as Vercel do not
// leave the prerendered HTML in .next, which would leave every page missing from the offline cache.
const pages = readdirSync("src/app", { recursive: true })
  .filter((file) => /(^|[\\/])page\.tsx$/.test(file) && !file.includes("["))
  .map((file) => {
    const parts = dirname(file).split(sep).filter((p) => p !== "." && !/^\(.*\)$/.test(p));
    return `/${parts.join("/")}`;
  });

// A new revision each build makes installed copies fetch the updated pages.
const revision = randomUUID();

export default serwist({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  precachePrerendered: false,
  // Example videos are streamed when a parent opens one, to keep the offline download small.
  globIgnores: ["public/videos/**"],
  additionalPrecacheEntries: pages.map((url) => ({ url, revision })),
});
