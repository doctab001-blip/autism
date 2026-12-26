import type { Metadata } from "next";
import { HomeView } from "@/features/home/HomeView";

export const metadata: Metadata = { title: "Full blueprint" };

export default function BlueprintPage() {
  return <HomeView />;
}
