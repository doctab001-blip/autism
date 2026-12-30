"use client";

import { useRef, useState } from "react";
import { btnPrimary, btnSecondary } from "@/components/ui";
import { buildBackup, parseBackup, restoreBackup } from "@/lib/backup";
import { downloadTextFile } from "@/lib/csv";

export function DataBackup() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ data: Record<string, string>; media: Record<string, string>; exportedAt: string } | null>(null);
  const [message, setMessage] = useState("");

  async function save() {
    const backup = await buildBackup();
    const count = Object.keys(backup.data).length;
    if (count === 0) {
      setMessage("There is nothing saved on this device yet, so there is nothing to back up.");
      return;
    }
    const day = new Date().toISOString().slice(0, 10);
    downloadTextFile(`homepath-backup-${day}.json`, JSON.stringify(backup), "application/json");
    setMessage(`Backup saved (${count} items). Keep the file somewhere private, such as your own cloud drive.`);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    const result = parseBackup(await file.text());
    if (fileRef.current) fileRef.current.value = "";
    if (!result.ok) {
      setPending(null);
      setMessage(result.error);
      return;
    }
    setPending({ data: result.data, media: result.media, exportedAt: result.exportedAt });
    setMessage("");
  }

  return (
    <div className="space-y-3">
      <p>
        Your information lives only on this device. Save a backup file now and then, so you can
        move to a new phone or recover if the browser is cleared. The file contains your child’s
        logs, photos and voice clips, so store it privately.
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={btnPrimary} onClick={() => void save()}>
          Export Full Backup
        </button>
        <button type="button" className={btnSecondary} onClick={() => fileRef.current?.click()}>
          Restore Backup
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-label="Choose a NextStep backup file"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
      </div>
      {pending ? (
        <div className="space-y-3 rounded-xl border border-line bg-paper p-4">
          <p className="font-semibold text-ink">
            Restore {Object.keys(pending.data).length} saved items
            {pending.exportedAt ? ` from ${new Date(pending.exportedAt).toLocaleDateString()}` : ""}?
            Values reflections and added tasks are combined with what is on this device. Other saved items are
            replaced.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className={btnPrimary}
              onClick={async () => {
                try {
                  await restoreBackup(pending.data, pending.media);
                  setMessage("Restored. Your saved information is back.");
                } catch {
                  setMessage("This device would not save the backup (storage may be full or blocked). Your saved items were not changed.");
                }
                setPending(null);
              }}
            >
              Yes, restore
            </button>
            <button type="button" className={btnSecondary} onClick={() => setPending(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}
      <p role="status" aria-live="polite" className="min-h-6 font-medium text-spruce-700">
        {message}
      </p>
    </div>
  );
}
