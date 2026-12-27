import type { Metadata } from "next";
import { WeeksView } from "@/features/weeks/WeeksView";

export const metadata: Metadata = { title: "One-week plans" };

export default function WeeksPage() {
  return <WeeksView />;
}
