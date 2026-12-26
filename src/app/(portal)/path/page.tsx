import type { Metadata } from "next";
import { PlanView } from "@/features/path/PlanView";

export const metadata: Metadata = { title: "Your goal path" };

export default function PlanPage() {
  return <PlanView />;
}
