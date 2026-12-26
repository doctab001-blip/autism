import type { Metadata } from "next";
import { PlanView } from "@/features/plan/PlanView";

export const metadata: Metadata = {
  title: "Your home plan",
  description: "A short, step-by-step home plan matched to your child’s age group and support needs.",
};

export default function PlanPage() {
  return <PlanView />;
}
