import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-[1280px]  px-6 py-16 text-neutral-900 sm:px-8">
      <Link
        href="/"
        className="text-xs font-medium text-[#3B82F6] hover:underline"
      >
        ← Back to Home
      </Link>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-neutral-900">
        Terms and Conditions
      </h1>
      <p className="mt-2 text-xs text-neutral-500">Last updated: December 2026</p>

      <div className="mt-10 max-w-3xl space-y-8 text-sm leading-relaxed text-neutral-700">
        <section>
          <h2 className="text-base font-semibold text-neutral-900">
            1. Service Overview
          </h2>
          <p className="mt-2">
            Pulvaq provides an embeddable website chat widget that answers
            visitor questions using business details supplied by the account
            owner, collects contact information from interested visitors, and
            sends inquiry summaries by email.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-neutral-900">
            2. Accounts and Business Information
          </h2>
          <p className="mt-2">
            You are responsible for keeping your account access secure, ensuring
            the accuracy of the business details and hours you provide, and only
            embedding the widget on website domains you own or are authorized to
            manage.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-neutral-900">
            3. Plans, Monthly Quotas, and Billing
          </h2>
          <p className="mt-2">
            Use of Pulvaq is subject to monthly message and inquiry allowances
            under the Free or Pro plan. Paid subscriptions are processed through
            our Merchant of Record, Paddle, and can be managed or canceled at any
            time.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-neutral-900">
            4. Acceptable Use
          </h2>
          <p className="mt-2">
            You agree not to abuse the service, attempt to bypass domain checks or
            monthly quotas, or use Pulvaq for unlawful, misleading, or automated
            spam activity.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-neutral-900">
            5. Availability and Changes
          </h2>
          <p className="mt-2">
            We work to keep the service reliable and available, while reserving
            the right to update features, quotas, or these terms as the platform
            evolves.
          </p>
        </section>
      </div>
    </main>
  );
}