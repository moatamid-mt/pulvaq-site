import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[1280px]  px-6 py-16 text-neutral-900 sm:px-8">
      <Link
        href="/"
        className="text-xs font-medium text-[#3B82F6] hover:underline"
      >
        ← Back to Home
      </Link>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-neutral-900">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-neutral-500">Last updated: December 2026</p>

      <div className="mt-10 max-w-3xl space-y-8 text-sm leading-relaxed text-neutral-700">
        <section>
          <h2 className="text-base font-semibold text-neutral-900">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            We collect account details provided during authentication, business
            configuration data entered during setup, and visitor messages or
            contact details submitted through the widget on enabled websites.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-neutral-900">
            2. How We Use Information
          </h2>
          <p className="mt-2">
            Information is used to answer visitor questions using your business
            details, deliver inquiry summaries to your email, enforce monthly
            usage limits, and maintain service reliability.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-neutral-900">
            3. Payments and Third-Party Services
          </h2>
          <p className="mt-2">
            Paid subscriptions are processed by Paddle. We do not store full
            payment card numbers on our servers. Authentication and email
            delivery use dedicated service providers required to operate Pulvaq.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-neutral-900">
            4. Data Retention and Contact
          </h2>
          <p className="mt-2">
            You may request updates or removal of your account data at any time
            through your account support channel.
          </p>
        </section>
      </div>
    </main>
  );
}