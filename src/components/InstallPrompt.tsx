"use client";

import { useEffect, useState } from "react";
import { btnPrimary } from "@/components/ui";
import { isNative } from "@/lib/native";

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
}

const DISMISS_KEY = "homepath-ui.install-dismissed";

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** Offers “install to home screen” where the browser allows it, and a hint on iPhone/iPad. */
export function InstallPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      /* ignore */
    }
    if (dismissed || isStandalone() || isNative()) return;
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
      setHidden(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const timer = isIos
      ? window.setTimeout(() => {
          setIos(true);
          setHidden(false);
        }, 0)
      : undefined;
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  if (hidden) return null;

  function dismiss() {
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
    setHidden(true);
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-paper p-4">
      <p className="flex-1 basis-64 text-ink">
        <strong>Keep Autism Plan on your home screen.</strong> It opens like an app and works without
        internet.
        {ios && !event ? " On iPhone or iPad: tap Share, then “Add to Home Screen”." : ""}
      </p>
      {event ? (
        <button
          type="button"
          className={btnPrimary}
          onClick={async () => {
            await event.prompt();
            setHidden(true);
          }}
        >
          Install app
        </button>
      ) : null}
      <button type="button" className="min-h-11 px-3 text-sm font-semibold text-spruce-700 underline" onClick={dismiss}>
        Not now
      </button>
    </div>
  );
}
