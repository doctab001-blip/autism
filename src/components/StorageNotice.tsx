"use client";

import { useSaveFailed } from "@/lib/useLocalStorage";

/** A quiet line shown only if this device refused to save something. */
export function StorageNotice() {
  const failed = useSaveFailed();
  return (
    <p role="status" className={failed ? "mb-4 rounded-xl border border-line bg-sand-100 p-3 text-ink print:hidden" : "sr-only"}>
      {failed
        ? "This device could not save your latest change (storage may be full or private). It is kept only while this page is open."
        : ""}
    </p>
  );
}
