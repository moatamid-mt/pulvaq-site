"use client";

import { useEffect, useRef, useState } from "react";
import { initializePaddle, type Paddle } from "@paddle/paddle-js";

interface UpgradeToProCardProps {
  userId?: string | null;
  widgetId?: string | null;
  customerEmail?: string | null;
  isPro?: boolean;
  manageSubscriptionUrl?: string | null;
  onSubscriptionCanceled?: () => void | Promise<void>;
}

export function UpgradeToProCard({
  userId,
  widgetId,
  customerEmail,
  isPro = false,
  manageSubscriptionUrl,
  onSubscriptionCanceled,
}: UpgradeToProCardProps) {
  const paddleRef = useRef<Paddle | null>(null);
  const [isOpening, setIsOpening] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const clientToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
    if (!clientToken) return;

    const env =
      process.env.NEXT_PUBLIC_PADDLE_ENV === "live" ? "production" : "sandbox";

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
    setStatusMessage(null);

    const priceId = process.env.NEXT_PUBLIC_PADDLE_PRO_PRICE_ID;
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

  const handleCancelSubscription = async () => {
    if (isCanceling) return;
    setIsCanceling(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/subscription/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          widgetId: widgetId ?? undefined,
          userId: userId ?? undefined,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setErrorMessage(
          typeof data?.error === "string"
            ? data.error
            : "Could not cancel subscription. Please try again."
        );
        return;
      }

      setConfirmingCancel(false);
      setStatusMessage(
        "Subscription canceled. Your clinic widget will return to the Free plan."
      );
      await onSubscriptionCanceled?.();
    } catch (err) {
      console.error("Failed to cancel subscription:", err);
      setErrorMessage("Network error while canceling subscription.");
    } finally {
      setIsCanceling(false);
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

        {manageSubscriptionUrl ? (
          <a
            href={manageSubscriptionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Manage Billing in Paddle
          </a>
        ) : null}

        {!confirmingCancel ? (
          <button
            type="button"
            onClick={() => {
              setErrorMessage(null);
              setConfirmingCancel(true);
            }}
            disabled={isCanceling}
            className="mt-3 flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-rose-200 bg-white px-4 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel Subscription
          </button>
        ) : (
          <div className="mt-4 rounded-2xl border border-rose-200/80 bg-rose-50/60 p-3.5">
            <p className="text-xs font-medium text-rose-900">
              Cancel your Pro plan?
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-rose-700">
              Your clinic widget will switch back to Free limits once
              canceled.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancelSubscription}
                disabled={isCanceling}
                className="flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg bg-rose-600 px-3 text-xs font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCanceling ? "Canceling..." : "Confirm Cancel"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingCancel(false)}
                disabled={isCanceling}
                className="flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                Keep Pro
              </button>
            </div>
          </div>
        )}

        {statusMessage ? (
          <p className="mt-3 text-xs font-medium text-emerald-700">
            {statusMessage}
          </p>
        ) : null}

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