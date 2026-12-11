import Link from "next/link";

export default function RefundPage() {
  return (
    <main className="mx-auto max-w-[1280px]  px-6 py-16 text-neutral-900 sm:px-8">
      <Link
        href="/"
        className="text-xs font-medium text-[#3B82F6] hover:underline"
      >
        ← Back to Home
      </Link>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-neutral-900">
        Refund Policy
      </h1>
      <p className="mt-2 text-xs text-neutral-500">Last updated: December 2026</p>

      <div className="mt-10 max-w-3xl space-y-8 text-sm leading-relaxed text-neutral-700">
        <section>
          <h2 className="text-base font-semibold text-neutral-900">
            1. Subscription Cancellation
          </h2>
          <p className="mt-2">
            You can cancel your Pro subscription at any time. Canceling stops
            future recurring charges while keeping plan access active through the
            end of the current billing period unless noted otherwise.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-neutral-900">
            2. Refunds and Billing Issues
          </h2>
          <p className="mt-2">
            Refund requests are reviewed on a case-by-case basis, including
            accidental duplicate charges or billing errors processed through
            Paddle. Please reach out through your account support channel with
            your order or transaction details as soon as possible.
          </p>
        </section>
      </div>
    </main>
  );
}