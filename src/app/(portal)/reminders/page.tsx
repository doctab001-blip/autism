import type { Metadata } from "next";
import { RemindersView } from "@/features/reminders/RemindersView";

export const metadata: Metadata = { title: "Routine reminders" };

export default function RemindersPage() {
  return <RemindersView />;
}
