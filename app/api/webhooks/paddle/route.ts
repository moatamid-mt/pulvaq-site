import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const PRO_MONTHLY_LIMIT = 1000;
const FREE_MONTHLY_LIMIT = 15;
const MAX_TIMESTAMP_DRIFT_SECONDS = 300;

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey);
}

function verifyPaddleSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string | undefined
): boolean {
  if (!secret) {
    console.error("SIG_FAIL: secret is missing");
    return false;
  }

  if (!signatureHeader) {
    console.error("SIG_FAIL: paddle-signature header is missing");
    return false;
  }

  const parts = Object.fromEntries(
    signatureHeader
      .split(";")
      .map((item) => item.trim().split("="))
      .filter(([k, v]) => Boolean(k) && Boolean(v))
  );

  const ts = parts.ts;
  const h1 = parts.h1;
  if (!ts || !h1) {
    console.error("SIG_FAIL: missing ts or h1", {
      hasTs: Boolean(ts),
      hasH1: Boolean(h1),
    });
    return false;
  }

  const tsSeconds = Number(ts);
  const nowSeconds = Math.floor(Date.now() / 1000);
  const drift = Math.abs(nowSeconds - tsSeconds);

  if (!Number.isFinite(tsSeconds) || drift > MAX_TIMESTAMP_DRIFT_SECONDS) {
    console.error("SIG_FAIL: timestamp drift", {
      tsSeconds,
      nowSeconds,
      drift,
    });
    return false;
  }

  const payload = `${ts}:${rawBody}`;
  const computed = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  try {
    const computedBuf = Buffer.from(computed, "hex");
    const h1Buf = Buffer.from(h1, "hex");
    if (computedBuf.length !== h1Buf.length) {
      console.error("SIG_FAIL: length mismatch", {
        computedLen: computedBuf.length,
        h1Len: h1Buf.length,
        secretLen: secret.length,
      });
      return false;
    }

    const ok = crypto.timingSafeEqual(computedBuf, h1Buf);
    if (!ok) {
      console.error("SIG_FAIL: hash mismatch", {
        secretLen: secret.length,
        rawBodyLen: rawBody.length,
      });
    }
    return ok;
  } catch {
    console.error("SIG_FAIL: buffer/hex error");
    return false;
  }
}

async function updateWidgetRecord(
  supabaseAdmin: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
  payload: Record<string, unknown>,
  identifiers: {
    widgetId?: string;
    subscriptionId?: string | null;
    customerId?: string | null;
  }
): Promise<{ updatedCount: number; error: unknown | null }> {
  const { widgetId, subscriptionId, customerId } = identifiers;

  if (widgetId) {
    const res = await supabaseAdmin
      .from("widgets")
      .update(payload)
      .eq("id", widgetId)
      .select("id");

    if (res.error) return { updatedCount: 0, error: res.error };
    if (res.data && res.data.length > 0) {
      return { updatedCount: res.data.length, error: null };
    }
  }

  if (subscriptionId) {
    const res = await supabaseAdmin
      .from("widgets")
      .update(payload)
      .eq("paddle_subscription_id", subscriptionId)
      .select("id");

    if (res.error) return { updatedCount: 0, error: res.error };
    if (res.data && res.data.length > 0) {
      return { updatedCount: res.data.length, error: null };
    }
  }

  if (customerId) {
    const res = await supabaseAdmin
      .from("widgets")
      .update(payload)
      .eq("paddle_customer_id", customerId)
      .select("id");

    if (res.error) return { updatedCount: 0, error: res.error };
    if (res.data && res.data.length > 0) {
      return { updatedCount: res.data.length, error: null };
    }
  }

  return {
    updatedCount: 0,
    error: null,
  };
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("paddle-signature");

    const isValid = verifyPaddleSignature(
      rawBody,
      signature,
      process.env.PADDLE_WEBHOOK_SECRET
    );

    if (!isValid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      console.error("Missing Supabase admin env variables");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    const event = JSON.parse(rawBody);
    const eventType: string | undefined = event?.event_type;
    const data = event?.data ?? {};

    const customData = data?.custom_data ?? {};
    const widgetId: string | undefined =
      customData.widgetId || customData.widget_id;

    const customerId: string | null = data?.customer_id ?? null;
    const subscriptionId: string | null =
      data?.subscription_id ??
      (eventType?.startsWith("subscription.") ? data?.id ?? null : null);

    const status = String(data?.status ?? "").toLowerCase();
    const scheduledAction = data?.scheduled_change?.action;

    const isScheduledToCancelAtPeriodEnd =
      eventType === "subscription.updated" &&
      (scheduledAction === "cancel" || status === "canceled");

    const shouldResetUsage =
      eventType === "subscription.created" ||
      eventType === "subscription.activated" ||
      eventType === "transaction.completed";

    if (
      !isScheduledToCancelAtPeriodEnd &&
      (eventType === "subscription.created" ||
        eventType === "subscription.activated" ||
        eventType === "subscription.updated" ||
        eventType === "transaction.completed")
    ) {
      const upgradePayload: Record<string, unknown> = {
        plan: "pro",
        monthly_limit: PRO_MONTHLY_LIMIT,
        ...(shouldResetUsage ? { monthly_used: 0, last_alert_level: 0 } : {}),
        ...(customerId ? { paddle_customer_id: customerId } : {}),
        ...(subscriptionId ? { paddle_subscription_id: subscriptionId } : {}),
      };

      const { updatedCount, error } = await updateWidgetRecord(
        supabaseAdmin,
        upgradePayload,
        {
          widgetId,
          subscriptionId,
          customerId,
        }
      );

      if (error) {
        console.error("Supabase upgrade update failed:", error);
        return NextResponse.json(
          { error: "Database update failed" },
          { status: 500 }
        );
      }

      if (updatedCount === 0) {
        console.warn("Paddle upgrade event did not match any widget:", {
          eventType,
          widgetId,
          subscriptionId,
          customerId,
        });
      }
    }

    if (
      eventType === "subscription.canceled" ||
      eventType === "subscription.past_due"
    ) {
      const downgradePayload: Record<string, unknown> = {
        plan: "free",
        monthly_limit: FREE_MONTHLY_LIMIT,
        last_alert_level: 0,
      };

      const { updatedCount, error } = await updateWidgetRecord(
        supabaseAdmin,
        downgradePayload,
        {
          widgetId,
          subscriptionId,
          customerId,
        }
      );

      if (error) {
        console.error("Supabase downgrade update failed:", error);
        return NextResponse.json(
          { error: "Database update failed" },
          { status: 500 }
        );
      }

      if (updatedCount === 0) {
        console.warn("Paddle downgrade event did not match any widget:", {
          eventType,
          widgetId,
          subscriptionId,
          customerId,
        });
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error("Paddle webhook error:", err);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}