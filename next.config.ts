import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
// `npm run build:native` bundles the whole app as static files for the iOS/Android wrapper.
const isNativeBuild = process.env.NATIVE_BUILD === "1";

const csp = [
  "default-src 'self'",
  "img-src 'self' data: blob: https://images.unsplash.com",
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "font-src 'self' data:",
  "media-src 'self' data: blob:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  ...(isNativeBuild ? { output: "export" as const, trailingSlash: true } : {}),
  ...(isNativeBuild
    ? {}
    : {
        async headers() {
          return [
            { source: "/:path*", headers: securityHeaders },
            {
              source: "/sw.js",
              headers: [
                { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
                { key: "Content-Type", value: "text/javascript; charset=utf-8" },
              ],
            },
          ];
        },
      }),
  /* config options here */
  images: {
    ...(isNativeBuild ? { unoptimized: true } : {}),
    qualities: [70, 75],
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  cacheComponents: !isNativeBuild,
  partialPrefetching: !isNativeBuild,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
