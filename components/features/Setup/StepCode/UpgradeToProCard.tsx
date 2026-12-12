"use client";

import { useEffect, useRef, useState } from "react";
import { initializePaddle, type Paddle } from "@paddle/paddle-js";

export interface UpgradeToProCardProps {
  userId?: string | null;
  widgetId?: string | null;
  customerEmail?: string | null;
  isPro?: boolean;
}

export function UpgradeToProCard({
  userId,
  widgetId,
  customerEmail,
  isPro = false,
}: UpgradeToProCardProps) {
  const paddleRef = useRef<Paddle | null>(null);
  const [isOpening, setIsOpening] = useState(false);
  const [isOpeningPortal, setIsOpeningPortal] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const clientToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN?.trim();
    if (!clientToken) return;

    const env =
      process.env.NEXT_PUBLIC_PADDLE_ENV?.trim() === "live"
        ? "production"
        : "sandbox";

    initializePaddle({
      environment: env,
      token: clientToken,
    })
      .then((paddleInstance) => {
        if (paddleInstance) {
          paddleRef.current = paddleInstance;
        }
      })
      .catch((err) => {
        console.error("Failed to initialize Paddle:", err);
      });
  }, []);

  const handleUpgradeClick = () => {
    setErrorMessage(null);

    const priceId = process.env.NEXT_PUBLIC_PADDLE_PRO_PRICE_ID?.trim();
    if (!priceId) {
      setErrorMessage("Missing Pro plan configuration.");
      console.error("Missing NEXT_PUBLIC_PADDLE_PRO_PRICE_ID");
      return;
    }

    if (!paddleRef.current) {
      setErrorMessage("Checkout is still loading. Please try again.");
      console.error("Paddle is not initialized yet");
      return;
    }

    setIsOpening(true);
    try {
      paddleRef.current.Checkout.open({
        items: [{ priceId, quantity: 1 }],
        ...(customerEmail ? { customer: { email: customerEmail } } : {}),
        customData: {
          ...(userId ? { userId } : {}),
          ...(widgetId ? { widgetId } : {}),
        },
        settings: {
          displayMode: "overlay",
          theme: "light",
        },
      });
    } finally {
      setIsOpening(false);
    }
  };

  const handleManageSubscription = async () => {
    if (isOpeningPortal) return;
    setIsOpeningPortal(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/subscription/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          widgetId: widgetId ?? undefined,
          userId: userId ?? undefined,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.url) {
        setErrorMessage(
          typeof data?.error === "string"
            ? data.error
            : "Could not open subscription portal. Please try again."
        );
        return;
      }

      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      console.error("Failed to open subscription portal:", err);
      setErrorMessage("Network error while opening subscription portal.");
    } finally {
      setIsOpeningPortal(false);
    }
  };

  if (isPro) {
    return (
      <div className="w-full rounded-3xl border border-blue-100/80 bg-gradient-to-br from-white via-[#f7f9ff] to-[#eef3ff] p-6 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <p className="text-base font-semibold text-slate-900">Pro Active</p>
          <span className="rounded-full bg-blue-100/80 px-2.5 py-0.5 text-[11px] font-medium text-[#2563eb]">
            Clinic Pro
          </span>
        </div>

        <p className="mt-1 text-sm leading-relaxed text-slate-500">
          Your Pulvaq Pro subscription is active for your dental clinic.
        </p>

        <button
          type="button"
          onClick={handleManageSubscription}
          disabled={isOpeningPortal}
          className="mt-4 flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isOpeningPortal ? "Opening Paddle..." : "Manage Subscription"}
        </button>

        {errorMessage ? (
          <p role="alert" className="mt-3 text-xs text-rose-600">
            {errorMessage}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="w-full rounded-3xl border border-blue-100/80 bg-gradient-to-br from-white via-[#f7f9ff] to-[#ebf1ff] p-6 shadow-xs">
      <h3 className="text-[17px] font-semibold tracking-tight text-slate-900">
        Upgrade to Pro
      </h3>
      <p className="mt-1.5 text-[13.5px] leading-snug text-slate-500">
        Want higher monthly patient inquiries &amp; callback alerts?
      </p>

      <button
        type="button"
        onClick={handleUpgradeClick}
        disabled={isOpening}
        className="mt-5 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#3b82f6] px-4 text-sm font-medium text-white transition hover:bg-[#2563eb] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isOpening ? "Opening checkout..." : "Upgrade to Pro"}
      </button>

      {errorMessage ? (
        <p role="alert" className="mt-3 text-xs text-rose-600">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

export default UpgradeToProCard;