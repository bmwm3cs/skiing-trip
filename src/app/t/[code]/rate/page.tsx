import { Suspense } from "react";
import { RateFlow } from "@/components/rate-flow";

export default function RatePage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading the rating sheet…</p>}>
      <RateFlow />
    </Suspense>
  );
}
