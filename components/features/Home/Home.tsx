"use client";

import Link from "next/link";
import { Show, SignInButton } from "@clerk/nextjs";
import { motion } from "motion/react";

const smoothEase = [0.22, 1, 0.36, 1] as const;

function AuthActionButton({
  label,
  className,
}: {
  label: string;
  className: string;
}) {
  return (
    <>
      <Show when="signed-out">
        <SignInButton
          mode="modal"
          forceRedirectUrl="/Setup"
          signUpForceRedirectUrl="/Setup"
        >
          <button type="button" className={className}>
            {label}
          </button>
        </SignInButton>
      </Show>

      <Show when="signed-in">
        <Link href="/Setup" className={className}>
          {label}
        </Link>
      </Show>
    </>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen scroll-smooth  text-neutral-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-neutral-200/60 /85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-base font-bold tracking-tight text-neutral-900"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#3B82F6]" />
            <span>Pulvaq</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-neutral-600 md:flex">
            <a href="#capabilities" className="transition hover:text-neutral-900">
              How it works
            </a>
            <a href="#use-cases" className="transition hover:text-neutral-900">
              For dental clinics
            </a>
            <a href="#protection" className="transition hover:text-neutral-900">
              Peace of mind
            </a>
            <a href="#pricing" className="transition hover:text-neutral-900">
              Plans
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <AuthActionButton
              label="Get Started"
              className="rounded-full bg-[#3B82F6] px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-600"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-6 sm:px-8">
        {/* Hero: Copy & CTA */}
        <section className="pt-12 pb-28 md:pt-16 md:pb-36">
          <div className="relative overflow-hidden rounded-3xl border border-blue-100/90 bg-gradient-to-br from-blue-50/90 via-blue-50/30 to-white px-6 py-12 sm:px-10 md:px-12 md:py-16">
            <div className="max-w-2xl text-left">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: smoothEase }}
                className="text-4xl font-bold leading-[1.08] tracking-tight text-neutral-900 sm:text-5xl md:text-[3.5rem]"
              >
                Every Patient Question.{" "}
                <span className="block text-[#3B82F6]">
                  Turned Into a Callback Request.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: smoothEase }}
                className="mt-6 max-w-lg text-base leading-relaxed text-neutral-600"
              >
                Pulvaq answers common patient questions about your dental clinic
                using your own details, collects contact info from patients
                seeking appointments or callbacks, and emails your front desk a
                clear summary.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.16, ease: smoothEase }}
                className="mt-8 flex flex-wrap items-center gap-3.5"
              >
                <AuthActionButton
                  label="Start for Free"
                  className="rounded-full bg-[#3B82F6] px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-600"
                />
              </motion.div>
            </div>
          </div>
        </section>

        {/* Two-Column Split Capabilities */}
        <section
          id="capabilities"
          className="border-t border-neutral-100 py-28 md:py-36"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, ease: smoothEase }}
            className="text-center"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
              HOW IT HELPS DAILY
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
              Clear answers for patients.
              <span className="block text-neutral-500">
                Callback details for your clinic.
              </span>
            </h2>
          </motion.div>

          <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, delay: 0.05, ease: smoothEase }}
              className="group"
            >
              <div className="rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-6">
                <div className="rounded-xl border border-neutral-200/70 bg-white p-4 text-xs text-neutral-600">
                  <div className="font-semibold text-neutral-900">
                    Your Clinic Treatments &amp; Hours Included
                  </div>
                  <p className="mt-1.5 text-neutral-500">
                    Replies stay aligned with the treatments, emergency care, and
                    hours your clinic actually offers—without guessing fees or
                    inventing clinical advice.
                  </p>
                </div>
              </div>
              <div className="mt-5 flex items-start gap-3.5">
                <span className="mt-1.5 h-5 w-1 shrink-0 rounded-full bg-[#3B82F6]" />
                <div>
                  <h3 className="text-base font-semibold text-neutral-900">
                    Accurate answers from your clinic info
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                    Patients get quick, helpful replies about opening hours,
                    treatments, and how to book—even outside clinic hours.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, delay: 0.14, ease: smoothEase }}
              className="group"
            >
              <div className="rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-6">
                <div className="rounded-xl border border-neutral-200/70 bg-white p-4 text-xs text-neutral-600">
                  <div className="font-semibold text-neutral-900">
                    Clean Patient Summary in Your Email
                  </div>
                  <p className="mt-1.5 text-neutral-500">
                    See which patient reached out, what treatment or callback
                    they need, and their contact details in one concise note.
                  </p>
                </div>
              </div>
              <div className="mt-5 flex items-start gap-3.5">
                <span className="mt-1.5 h-5 w-1 shrink-0 rounded-full bg-[#3B82F6]" />
                <div>
                  <h3 className="text-base font-semibold text-neutral-900">
                    Never miss a patient callback
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                    Captures name and phone or email when a patient wants to
                    speak with the clinic and sends a clear summary to your inbox.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Horizontal Editorial Rows (UI Left + Copy Right) */}
        <section
          id="use-cases"
          className="border-t border-neutral-100 py-28 md:py-36"
        >
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, ease: smoothEase }}
            className="max-w-lg text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl"
          >
            Made for busy dental clinics and patient care teams.
          </motion.h2>

          <div className="mt-16 space-y-20">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: smoothEase }}
              className="grid grid-cols-1 items-center gap-10 md:grid-cols-12"
            >
              <div className="rounded-2xl border border-neutral-200/80 bg-neutral-50/60 p-6 md:col-span-7">
                <div className="rounded-xl border border-neutral-200/70 bg-white p-5 text-xs">
                  <div className="flex items-center justify-between text-neutral-500">
                    <span>Guided Setup • Few Minutes</span>
                    <span className="font-medium text-[#3B82F6]">Step-by-Step</span>
                  </div>
                  <p className="mt-3 text-sm font-medium text-neutral-900">
                    Add your dental clinic details, pick your button color, and
                    copy the script
                  </p>
                  <p className="mt-1 text-neutral-500">
                    No coding background required—configure your clinic settings
                    and paste the snippet onto your practice website.
                  </p>
                </div>
              </div>
              <div className="md:col-span-5">
                <h3 className="text-xl font-semibold text-neutral-900">
                  Simple setup in minutes
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
                  Add your clinic services and hours, match the button to your
                  practice brand, and place the snippet on your site without
                  technical overhead.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: smoothEase }}
              className="grid grid-cols-1 items-center gap-10 md:grid-cols-12"
            >
              <div className="rounded-2xl border border-neutral-200/80 bg-neutral-50/60 p-6 md:col-span-7">
                <div className="rounded-xl border border-neutral-200/70 bg-white p-5 text-xs">
                  <div className="flex items-center justify-between text-neutral-500">
                    <span>Monthly Usage Reminder</span>
                    <span className="font-medium text-[#3B82F6]">Threshold Alert</span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                    <div className="h-full w-4/5 rounded-full bg-[#3B82F6]" />
                  </div>
                  <p className="mt-2.5 text-neutral-500">
                    Stay informed as monthly patient conversations approach
                    limits, with smooth upgrades to Pro for busier clinics.
                  </p>
                </div>
              </div>
              <div className="md:col-span-5">
                <h3 className="text-xl font-semibold text-neutral-900">
                  Clear monthly limits and alerts
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
                  Stay informed as monthly patient conversations approach
                  limits, with smooth upgrades to Pro when your clinic needs
                  higher volume.
                </p>
                <a
                  href="#pricing"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B82F6] hover:text-blue-700"
                >
                  <span>View Plans</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Dark Contrast Peace-of-Mind Band */}
        <section id="protection" className="py-12 md:py-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6, ease: smoothEase }}
            className="rounded-3xl bg-neutral-950 px-6 py-20 text-white sm:px-12 md:py-24"
          >
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Built for everyday clinic reliability.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                Keep your patient assistant tied to your clinic website with
                predictable monthly limits and steady performance.
              </p>
            </div>

            <div className="mx-auto mt-14 grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <span className="text-xs font-semibold text-[#3B82F6]">
                  01 / YOUR CLINIC SITE ONLY
                </span>
                <h3 className="mt-3 text-base font-semibold text-white">
                  Tied to your domain
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-neutral-400">
                  Runs only on the clinic website domain you approve so others
                  cannot embed or misuse your widget elsewhere.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <span className="text-xs font-semibold text-[#3B82F6]">
                  02 / STEADY USAGE
                </span>
                <h3 className="mt-3 text-base font-semibold text-white">
                  Protected against misuse
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-neutral-400">
                  Prevents sudden automated spikes from consuming your clinic&apos;s
                  monthly conversation allowance.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <span className="text-xs font-semibold text-[#3B82F6]">
                  03 / NO SURPRISES
                </span>
                <h3 className="mt-3 text-base font-semibold text-white">
                  Transparent monthly plan
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-neutral-400">
                  Know your monthly allowance upfront and move to Pro only when
                  patient inquiries grow.
                </p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Plans & Limits Section (Before Footer) */}
        <section
          id="pricing"
          className="border-t border-neutral-100 py-28 md:py-36"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, ease: smoothEase }}
            className="mx-auto max-w-xl text-center"
          >
            <h2 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
              Manage your clinic plan
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              Stay informed as monthly patient conversations approach limits,
              with smooth upgrades to Pro when you need higher capacity.
            </p>
          </motion.div>

          <div className="mx-auto mt-14 grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, delay: 0.05, ease: smoothEase }}
              className="flex flex-col justify-between rounded-2xl border border-neutral-200/80 bg-white p-8"
            >
              <div>
                <h3 className="text-xl font-semibold text-neutral-900">
                  Free
                </h3>
                <ul className="mt-6 space-y-3 text-sm text-neutral-600">
                  <li>✓ Answers from your clinic info</li>
                  <li>✓ Patient callback capture &amp; email summaries</li>
                  <li>✓ Tied to your clinic domain</li>
                  <li className="font-medium text-[#3B82F6]">
                    Starter monthly patient chats
                  </li>
                </ul>
              </div>

              <div className="mt-8 rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-5">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-neutral-900">
                    $0
                  </span>
                  <span className="text-xs text-neutral-500">/ month</span>
                </div>
                <AuthActionButton
                  label="Start Free"
                  className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, delay: 0.14, ease: smoothEase }}
              className="flex flex-col justify-between rounded-2xl border border-blue-200 bg-white p-8 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-neutral-900">
                    Pro
                  </h3>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-[#3B82F6]">
                    Higher Capacity
                  </span>
                </div>

                <ul className="mt-6 space-y-3 text-sm text-neutral-600">
                  <li>✓ Everything in Free</li>
                  <li>✓ Monthly usage threshold alerts</li>
                  <li>✓ Higher monthly patient inquiry volume</li>
                  <li>✓ Steady handling during busy clinic days</li>
                  <li className="font-medium text-[#3B82F6]">
                    Expanded monthly capacity
                  </li>
                </ul>
              </div>

              <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50/40 p-5">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-neutral-900">
                    Pro
                  </span>
                  <span className="text-xs text-neutral-500">
                    / growing dental clinics
                  </span>
                </div>
                <AuthActionButton
                  label="Upgrade to Pro"
                  className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600"
                />
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200/80 bg-neutral-50/40 py-14">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="text-base font-bold text-neutral-900">Pulvaq</p>
            <p className="mt-1 text-xs text-neutral-500">
              Website chat assistant and callback capture for dental clinics.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-7 text-xs font-medium text-neutral-600">
            <a href="#capabilities" className="hover:text-neutral-900">
              How it works
            </a>
            <a href="#pricing" className="hover:text-neutral-900">
              Plans
            </a>
            <Link href="/Setup" className="hover:text-neutral-900">
              Setup
            </Link>
            <Link href="/Terms" className="hover:text-neutral-900">
              Terms
            </Link>
            <Link href="/Privacy" className="hover:text-neutral-900">
              Privacy
            </Link>
            <Link href="/Refund" className="hover:text-neutral-900">
              Refund
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}