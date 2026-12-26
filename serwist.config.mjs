// Runs after `next build` (see package.json) and writes public/sw.js. Works with Turbopack.
import { serwist } from "@serwist/next/config";

export default serwist({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
});
