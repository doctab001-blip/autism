"use client";

import { useState } from "react";
import { DataBackup } from "@/components/DataBackup";
import { btnDanger, btnSecondary } from "@/components/ui";
import { clearMedia } from "@/lib/mediaStore";
import { eraseAllHomePathData } from "@/lib/useLocalStorage";

/** Back up, restore or erase everything saved on this device. */
export function DataControls() {
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="space-y-3">
      <DataBackup />
      {confirming ? (
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-clay-700">
            Erase all saved data on this device? This cannot be undone.
          </span>
          <button
            type="button"
            className={btnDanger}
            onClick={() => {
              eraseAllHomePathData();
              void clearMedia();
              setConfirming(false);
            }}
          >
            Yes, erase everything
          </button>
          <button type="button" className={btnSecondary} onClick={() => setConfirming(false)}>
            Cancel
          </button>
        </div>
      ) : (
        <button type="button" className={btnSecondary} onClick={() => setConfirming(true)}>
          Erase all saved data
        </button>
      )}
    </div>
  );
}
