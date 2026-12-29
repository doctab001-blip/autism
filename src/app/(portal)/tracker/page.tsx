import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackerView } from "@/features/tracker/TrackerView";

export const metadata: Metadata = { title: "ABC Behavior Tracker" };

export default function TrackerPage() {
  return (
    <Suspense>
      <TrackerView />
    </Suspense>
  );
}
