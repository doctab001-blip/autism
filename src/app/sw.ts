/// <reference lib="webworker" />
/**
 * NextStep service worker. Every page, script (including the clinical content) and public
 * asset is precached at install, so the portal and child board work with no connection.
 * Nothing the family types passes through here; only the app itself is cached.
 */
import {
  CacheFirst,
  ExpirationPlugin,
  NetworkFirst,
  NetworkOnly,
  RangeRequestsPlugin,
  Serwist,
  type PrecacheEntry,
  type SerwistGlobalConfig,
} from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}
declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  // Safari asks for audio in byte ranges; this answers those from the cached read-aloud clips.
  precacheOptions: {
    cleanupOutdatedCaches: true,
    plugins: [new RangeRequestsPlugin()],
    // These only tell a page what to show, so the saved copy still matches when offline.
    ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^checkin$/, /^need$/],
  },
  skipWaiting: true,
  clientsClaim: true,
  // Same-origin only: the site's Content-Security-Policy blocks the worker from fetching elsewhere.
  runtimeCaching: [
    // Videos are streamed in byte ranges, which the cache cannot store.
    { matcher: ({ sameOrigin, url }) => sameOrigin && url.pathname.endsWith(".mp4"), handler: new NetworkOnly() },
    {
      matcher: ({ sameOrigin, url }) => sameOrigin && url.pathname.startsWith("/_next/image"),
      handler: new CacheFirst({
        cacheName: "hp-images",
        plugins: [new ExpirationPlugin({ maxEntries: 40 })],
      }),
    },
    {
      matcher: ({ sameOrigin, url }) => sameOrigin && url.pathname !== "/sw.js",
      handler: new NetworkFirst({
        cacheName: "hp-runtime",
        networkTimeoutSeconds: 5,
        plugins: [new ExpirationPlugin({ maxEntries: 80 })],
      }),
    },
  ],
  fallbacks: {
    entries: [{ url: "/~offline", matcher: ({ request }) => request.destination === "document" }],
  },
});

/** Remove caches left by the earlier hand-written worker. */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("homepath-")).map((k) => caches.delete(k)))),
  );
});

/** Tapping a routine reminder brings NextStep forward. */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((open) => (open[0] ? open[0].focus() : self.clients.openWindow("/reminders"))),
  );
});

serwist.addEventListeners();
