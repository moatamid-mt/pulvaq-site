export default function SetupLoading() {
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