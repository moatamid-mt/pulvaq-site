import { Suspense } from "react";
import SetupAuthGuard from "@/components/features/Setup/SetupAuthGuard";

function SetupFallback() {
  return (
    <div
      className="min-h-screen w-full bg-[#FFFFFF] flex items-center justify-center px-6"
      role="status"
      aria-live="polite"
      aria-label="Loading setup"
    >
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-neutral-200 border-t-[#3B82F6]" />
    </div>
  );
}

export default function SetupPage() {
  return (
    <Suspense fallback={<SetupFallback />}>
      <SetupAuthGuard />
    </Suspense>
  );
}