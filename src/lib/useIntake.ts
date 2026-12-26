"use client";

import { useCallback } from "react";
import { INTAKE_KEY, isStoredIntake, type StoredIntake } from "@/data/intake";
import { useLocalStorage } from "@/lib/useLocalStorage";

/** The saved intake answers (this device only). `intake` is null until setup is finished. */
export function useIntake() {
  const [intake, setIntake, reset] = useLocalStorage<StoredIntake | null>(
    INTAKE_KEY,
    null,
    (v): v is StoredIntake | null => isStoredIntake(v),
  );
  const saveIntake = useCallback((value: StoredIntake) => setIntake(value), [setIntake]);
  return { intake, saveIntake, clearIntake: reset };
}
