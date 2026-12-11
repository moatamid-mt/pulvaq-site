"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, useReducedMotion } from "motion/react";
import { stepInfoSchema, type StepInfoData } from "./stepInfoSchema";
export type { StepInfoData };

interface StepInfoProps {
  initialData?: Partial<StepInfoData>;
  onContinue?: (data: StepInfoData) => void;
  isSubmitting?: boolean;
}

export default function StepInfo({
  initialData,
  onContinue,
  isSubmitting = false,
}: StepInfoProps) {
  const shouldReduceMotion = useReducedMotion();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StepInfoData>({
    resolver: zodResolver(stepInfoSchema),
    defaultValues: {
      businessName: initialData?.businessName ?? "",
      websiteDomain: initialData?.websiteDomain ?? "",
      notificationEmail: initialData?.notificationEmail ?? "",
      offerSummary: initialData?.offerSummary ?? "",
    },
  });

  const onSubmit = (data: StepInfoData) => {
    onContinue?.(data);
  };

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: 0.18, ease: [0.22, 1, 0.36, 1] as const }
      }
      className="w-full"
    >
      <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.02em] text-[#111111]">
        Set up your clinic assistant
      </h1>

      <p className="mt-1.5 text-sm text-[#555555]">
        Tell Pulvaq about your dental clinic and where to send patient callback
        requests.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="business-name"
              className="block text-xs font-medium text-[#111111]"
            >
              Dental Clinic Name
            </label>
            <input
              id="business-name"
              type="text"
              placeholder="e.g. Harbourview Dental Studio"
              {...register("businessName")}
              className="mt-2 w-full rounded-lg border border-[#E5E7EB] bg-transparent px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#A3A3A3] focus:border-[#3B82F6] focus:outline-none transition-colors"
            />
            {errors.businessName && (
              <p role="alert" className="mt-1.5 text-xs text-red-600">
                {errors.businessName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="website-domain"
              className="block text-xs font-medium text-[#111111]"
            >
              Clinic Website Domain
            </label>
            <input
              id="website-domain"
              type="text"
              placeholder="e.g. harbourviewdental.co.nz"
              {...register("websiteDomain")}
              className="mt-2 w-full rounded-lg border border-[#E5E7EB] bg-transparent px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#A3A3A3] focus:border-[#3B82F6] focus:outline-none transition-colors"
            />
            {errors.websiteDomain && (
              <p role="alert" className="mt-1.5 text-xs text-red-600">
                {errors.websiteDomain.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="notification-email"
            className="block text-xs font-medium text-[#111111]"
          >
            Email for Patient Callback Alerts
          </label>
          <input
            id="notification-email"
            type="email"
            placeholder="reception@clinic.co.nz"
            {...register("notificationEmail")}
            className="mt-2 w-full rounded-lg border border-[#E5E7EB] bg-transparent px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#A3A3A3] focus:border-[#3B82F6] focus:outline-none transition-colors"
          />
          {errors.notificationEmail && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.notificationEmail.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="offer-summary"
            className="block text-xs font-medium text-[#111111]"
          >
            Treatments, hours &amp; clinic info
          </label>
          <textarea
            id="offer-summary"
            rows={4}
            placeholder="Describe your dental treatments, emergency care, ACC/WINZ support, opening hours, or booking process so the assistant can answer patient questions..."
            {...register("offerSummary")}
            className="mt-2 w-full rounded-lg border border-[#E5E7EB] bg-transparent px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#A3A3A3] focus:border-[#3B82F6] focus:outline-none transition-colors resize-none"
          />
          {errors.offerSummary && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.offerSummary.message}
            </p>
          )}
        </div>

        <div className="pt-2">
          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
            className="w-full rounded-lg bg-[#3B82F6] text-white py-3 text-sm font-medium shadow-[0_10px_25px_-5px_rgba(59,130,246,0.45)] hover:bg-[#2563EB] hover:shadow-[0_12px_28px_-5px_rgba(37,99,235,0.55)] disabled:opacity-60 transition-all cursor-pointer"
          >
            {isSubmitting ? "Saving..." : "Continue"}
          </motion.button>
        </div>
      </form>
    </motion.section>
  );
}