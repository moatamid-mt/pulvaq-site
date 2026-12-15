"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { initializePaddle, type Paddle } from "@paddle/paddle-js";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";

export interface StepCodePreviewConfig {
  widgetId?: string;
  businessName?: string;
  notificationEmail?: string;
  buttonColor?: string;
  position?: "bottom-right" | "bottom-left";
}

interface StepCodeProps {
  config?: StepCodePreviewConfig;
  isPro?: boolean;
  onBack?: () => void | Promise<void>;
  onFinish?: () => void | Promise<void>;
}

export default function StepCode({
  config,
  onBack,
  onFinish,
}: StepCodeProps) {
  const [copied, setCopied] = useState(false);
  const [isGoingBack, setIsGoingBack] = useState(false);
  const [isOpeningCheckout, setIsOpeningCheckout] = useState(false);
  const paddleRef = useRef<Paddle | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { user } = useUser();

  useEffect(() => {
    const clientToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN?.trim();
    const env =
      process.env.NEXT_PUBLIC_PADDLE_ENV?.trim() === "live"
        ? "production"
        : "sandbox";

    if (!clientToken) {
      return;
    }

    initializePaddle({
      environment: env,
      token: clientToken,
      eventCallback: (event) => {
        if (event.name === "checkout.error" || event.name === "checkout.closed") {
          setIsOpeningCheckout(false);
        }
      },
    })
      .then((instance) => {
        if (instance) {
          paddleRef.current = instance;
        }
      })
      .catch(() => {
        // معطل مؤقتاً أثناء الإطلاق الأول
      });
  }, []);

  const snippet = useMemo(() => {
    const color = config?.buttonColor ?? "#000000";
    const position = config?.position ?? "bottom-right";
    const widgetIdAttr = config?.widgetId
      ? `\n  data-widget-id="${config.widgetId}"`
      : "";
    const siteName = config?.businessName?.trim() || "your-clinic";

    const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");
    const browserOrigin =
      typeof window !== "undefined" ? window.location.origin : "";
    const isBrowserLocal =
      browserOrigin.includes("localhost") || browserOrigin.includes("127.0.0.1");

    const origin =
      (!isBrowserLocal && browserOrigin) ||
      envUrl ||
      browserOrigin ||
      "https://cdn.pulvaq.com";

    return `<script
  src="${origin}/widget.js"${widgetIdAttr}
  data-site="${siteName}"
  data-color="${color}"
  data-position="${position}"
  async
></script>`;
  }, [
    config?.widgetId,
    config?.businessName,
    config?.buttonColor,
    config?.position,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      toast.success("Clinic widget snippet copied to clipboard.", {
        duration: 3000,
      });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      toast.error("Could not copy snippet.", { duration: 3000 });
    }
  };

  const handleBackClick = async () => {
    if (isGoingBack || isOpeningCheckout || !onBack) return;
    setIsGoingBack(true);
    await new Promise((resolve) => setTimeout(resolve, 220));
    try {
      await onBack();
    } finally {
      setIsGoingBack(false);
    }
  };

  const handleDoneClick = () => {
    toast.success(
      "All set. Once added to your dental clinic site, patient callback summaries go to your email.",
      { duration: 10000 }
    );
    onFinish?.();
  };

  // محفوظ للرجوع إليه لاحقاً عند تفعيل الاشتراك المدفوع
  void user;
  void paddleRef;

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: 0.18, ease: [0.22, 1, 0.36, 1] as const }
      }
      className="w-full bg-[#FFFFFF]"
    >
      <h1 className="text-2xl sm:text-[32px] font-semibold tracking-[-0.02em] text-[#111111]">
        Install your clinic widget
      </h1>

      <p className="mt-1.5 text-sm leading-relaxed text-[#555555]">
        Paste this snippet before{" "}
        <code className="text-xs bg-[#FFFFFF] border border-[#E5E7EB] px-1.5 py-0.5 rounded text-[#111111] break-all">
          &lt;/body&gt;
        </code>{" "}
        on your dental clinic website. Patient callback requests go to{" "}
        <span className="font-medium text-[#111111] break-all">
          {config?.notificationEmail?.trim() || "your clinic email"}
        </span>
        .
      </p>

      <div className="mt-6 sm:mt-7 space-y-5">
        {/* صندوق الكود */}
        <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] overflow-hidden">
          <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#E2E8F0] bg-[#F8FAFC]">
            <span className="text-xs font-medium text-[#555555]">
              HTML Snippet
            </span>

            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[36px] rounded-md border border-[#E5E7EB] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#111111] hover:border-[#3B82F6] transition-colors cursor-pointer"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <pre className="p-3.5 text-xs leading-relaxed text-[#111111] overflow-x-auto bg-[#FFFFFF]">
            <code>{snippet}</code>
          </pre>
        </div>

        {/* أزرار الرجوع والإنهاء */}
        <div className="pt-1 flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={handleBackClick}
            disabled={isGoingBack || isOpeningCheckout}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-[#111111] px-4 py-3 text-sm font-medium hover:bg-[#F1F5F9] transition-colors cursor-pointer disabled:opacity-60"
          >
            {isGoingBack && (
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-300 border-t-[#3B82F6]"
                aria-hidden="true"
              />
            )}
            <span>Back</span>
          </button>

          <motion.button
            type="button"
            onClick={handleDoneClick}
            disabled={isGoingBack}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#3B82F6] text-white py-3 px-4 text-sm font-medium shadow-[0_10px_25px_-5px_rgba(59,130,246,0.45)] hover:bg-[#2563EB] hover:shadow-[0_12px_28px_-5px_rgba(37,99,235,0.55)] disabled:opacity-60 transition-all cursor-pointer"
          >
            Done
          </motion.button>
        </div>
      </div>
    </motion.section>
  );
}