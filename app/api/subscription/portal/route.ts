import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const paddleApiKey = process.env.PADDLE_API_KEY?.trim();

const supabase =
  supabaseUrl && supabaseServiceKey
    ? createClient(supabaseUrl, supabaseServiceKey)
    : null;

interface PortalSubscriptionUrls {
  id?: string;
  view_subscription?: string;
  cancel_subscription?: string;
  update_subscription_payment_method?: string;
}

interface PortalSessionResponse {
  data?: {
    urls?: {
      general?: {
        overview?: string;
      };
      subscriptions?: PortalSubscriptionUrls[];
    };
  };
  error?: {
    detail?: string;
  };
}

export async function POST(req: Request) {
  try {
    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase service configuration is missing." },
        { status: 500 }
      );
    }

    if (!paddleApiKey) {
      return NextResponse.json(
        { error: "Paddle API key is missing." },
        { status: 500 }
      );
    }

    const { userId: authUserId } = await auth();
    if (!authUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const widgetId =
      typeof body?.widgetId === "string" && body.widgetId.trim()
        ? body.widgetId.trim()
        : undefined;

    let query = supabase
      .from("widgets")
      .select("paddle_customer_id, paddle_subscription_id")
      .eq("user_id", authUserId);

    if (widgetId) {
      query = query.eq("id", widgetId);
    }

    const { data: widget, error } = await query.maybeSingle();

    if (error) {
      console.error("Supabase widget lookup error:", error);
      return NextResponse.json(
        { error: "Failed to load billing profile." },
        { status: 500 }
      );
    }

    if (!widget?.paddle_customer_id) {
      return NextResponse.json(
        { error: "No active billing profile found." },
        { status: 404 }
      );
    }

    const paddleEnv = process.env.NEXT_PUBLIC_PADDLE_ENV?.trim();
    const baseUrl =
      paddleEnv === "live"
        ? "https://api.paddle.com"
        : "https://sandbox-api.paddle.com";

    const subscriptionId = widget.paddle_subscription_id?.trim();
    const payload = subscriptionId
      ? { subscription_ids: [subscriptionId] }
      : {};

    const response = await fetch(
      `${baseUrl}/customers/${widget.paddle_customer_id}/portal-sessions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${paddleApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const data = (await response.json().catch(() => ({}))) as PortalSessionResponse;

    if (!response.ok) {
      console.error("Paddle portal error:", data);
      return NextResponse.json(
        { error: data?.error?.detail || "Failed to create portal session." },
        { status: response.status }
      );
    }

    const subscriptions = data.data?.urls?.subscriptions ?? [];
    const matchedSubscription = subscriptionId
      ? subscriptions.find((item) => item.id === subscriptionId)
      : subscriptions[0];

    const portalUrl =
      matchedSubscription?.view_subscription ||
      subscriptions[0]?.view_subscription ||
      data.data?.urls?.general?.overview;

    if (!portalUrl) {
      return NextResponse.json(
        { error: "Portal URL was not returned by Paddle." },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: portalUrl });
  } catch (err) {
    console.error("Portal route error:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}