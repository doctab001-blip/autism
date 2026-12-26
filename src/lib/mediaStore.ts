"use client";

/**
 * Photos and voice clips live in IndexedDB, not localStorage (which stops at about 5 MB).
 * Saved items hold a short reference ("idb:<id>"). If IndexedDB is unavailable the data URL
 * is kept inline instead, so nothing is lost.
 */
import { openDB, type IDBPDatabase } from "idb";
import { useEffect, useState } from "react";
import { uid } from "@/lib/id";

const STORE = "media";
const PREFIX = "idb:";
let dbPromise: Promise<IDBPDatabase> | null = null;

function db(): Promise<IDBPDatabase> {
  dbPromise ??= openDB("homepath-media", 1, {
    upgrade(d) {
      d.createObjectStore(STORE);
    },
  }).catch((error) => {
    dbPromise = null;
    throw error;
  });
  return dbPromise;
}

export const isMediaRef = (v: string): boolean => v.startsWith(PREFIX);
export const mediaId = (ref: string): string => ref.slice(PREFIX.length);

/** Saves a data URL and returns its reference. */
export async function storeMedia(dataUrl: string): Promise<string> {
  try {
    const id = uid();
    await (await db()).put(STORE, dataUrl, id);
    // Ask the browser not to clear this site's storage when space runs low.
    void navigator.storage?.persist?.().catch(() => false);
    return PREFIX + id;
  } catch {
    return dataUrl;
  }
}

export async function deleteMedia(ref: string | undefined): Promise<void> {
  if (!ref || !isMediaRef(ref)) return;
  try {
    await (await db()).delete(STORE, mediaId(ref));
  } catch {
    /* an orphaned clip is harmless */
  }
}

export async function readMedia(ref: string): Promise<string | undefined> {
  try {
    return (await (await db()).get(STORE, mediaId(ref))) as string | undefined;
  } catch {
    return undefined;
  }
}

/** Writes clips from a backup, keeping their ids. Throws if they cannot be saved. */
export async function importMedia(media: Record<string, string>): Promise<void> {
  const entries = Object.entries(media);
  if (entries.length === 0) return;
  const tx = (await db()).transaction(STORE, "readwrite");
  await Promise.all([...entries.map(([id, value]) => tx.store.put(value, id)), tx.done]);
}

export async function clearMedia(): Promise<void> {
  try {
    await (await db()).clear(STORE);
  } catch {
    /* nothing stored */
  }
}

/** Loads the given references once, and returns a function that turns any value into a usable URL. */
export function useMedia(values: (string | undefined)[]): (value: string | undefined) => string | undefined {
  const [loaded, setLoaded] = useState<Record<string, string>>({});
  const wanted = values.filter((v): v is string => !!v && isMediaRef(v)).join("|");

  useEffect(() => {
    if (!wanted) return;
    let live = true;
    void Promise.all(wanted.split("|").map(async (ref) => [ref, await readMedia(ref)] as const)).then((rows) => {
      if (!live) return;
      setLoaded((prev) => {
        const next = { ...prev };
        rows.forEach(([ref, url]) => {
          if (url) next[ref] = url;
        });
        return next;
      });
    });
    return () => {
      live = false;
    };
  }, [wanted]);

  return (value) => (!value ? undefined : isMediaRef(value) ? loaded[value] : value);
}
