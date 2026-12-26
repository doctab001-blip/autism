import type { Metadata } from "next";
import { IntakeWizard } from "@/features/intake/IntakeWizard";

export const metadata: Metadata = {
  title: "Set up your child’s plan",
  description: "A short, private questionnaire that picks the closest home plan. Not a diagnosis.",
};

export default function StartPage() {
  return <IntakeWizard />;
}
