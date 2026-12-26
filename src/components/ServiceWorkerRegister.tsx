"use client";

import { useEffect } from "react";
import { isNative } from "@/lib/native";

/** Registers the offline service worker in production builds only. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || isNative() || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      /* offline support is a bonus; the site works without it */
    });
  }, []);
  return null;
}
