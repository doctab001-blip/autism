"use client";

import { SerwistProvider } from "@serwist/next/react";
import { isNative } from "@/lib/native";

/**
 * Registers the offline service worker (production website only).
 * reloadOnOnline is off so a half-filled tracker entry is never lost when the connection returns.
 */
export function ServiceWorkerRegister() {
  return (
    <SerwistProvider
      swUrl="/sw.js"
      disable={process.env.NODE_ENV !== "production" || isNative()}
      reloadOnOnline={false}
      options={{ type: "classic" }}
    />
  );
}
