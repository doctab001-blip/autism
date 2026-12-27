import type { Metadata } from "next";
import { Suspense } from "react";
import { NowView } from "@/features/now/NowView";

export const metadata: Metadata = { title: "Right now" };

export default function NowPage() {
  return (
    <Suspense>
      <NowView />
    </Suspense>
  );
}
