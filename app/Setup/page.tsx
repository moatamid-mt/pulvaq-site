import { Suspense } from "react";
import SetupAuthGuard from "@/components/features/Setup/SetupAuthGuard";

export default function SetupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen " />}>
      <SetupAuthGuard />
    </Suspense>
  );
}