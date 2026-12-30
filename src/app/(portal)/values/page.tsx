import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { DEFAULT_TASKS } from "@/components/values/data";
import { ValuesApp } from "@/components/values/ValuesApp";

export const metadata: Metadata = {
  title: "Nurturing Values",
  description: "A family space for everyday tasks and short reflections: Do, Pause, Think.",
};

export default function ValuesPage() {
  // Checked when the page is built, so a photo that has not been added is never requested.
  const missing = DEFAULT_TASKS.map((t) => t.image).filter((src) => !existsSync(join(process.cwd(), "public", src)));
  return <ValuesApp missing={missing} />;
}
