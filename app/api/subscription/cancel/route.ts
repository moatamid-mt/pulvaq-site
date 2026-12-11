import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey);
}

function getPaddleApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_PADDLE_ENV === "live"
    ? "https://api.paddle.com"
    : "https://sandbox-api.paddle.com";
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const widgetId: string | undefined =
      typeof body?.widgetId === "string" && body.widgetId.trim()
        ? body.widgetId.trim()
        : undefined;

    const apiKey = process.env.PADDLE_API_KEY;
    const supabaseAdmin = getSupabaseAdmin();
    if (!apiKey || !supabaseAdmin) {
      return NextResponse.json(
        { error: "Server billing configuration is incomplete." },
        { status: 500 }
      );
    }

    let query = supabaseAdmin
      .from("widgets")
      .select("id, paddle_subscription_id")
      .eq("user_id", userId);

    if (widgetId) {
      query = query.eq("id", widgetId);
    }

    const { data: widget, error: fetchError } = await query
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fetchError || !widget) {
      return NextResponse.json(
        { error: "Widget not found for this account." },
        { status: 404 }
      );
    }

    if (!widget.paddle_subscription_id) {
      return NextResponse.json(
        { error: "No active Paddle subscription found for this widget." },
        { status: 400 }
      );
    }

    const paddleRes = await fetch(
      `${getPaddleApiBaseUrl()}/subscriptions/${widget.paddle_subscription_id}/cancel`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          effective_from: "next_billing_period",
        }),
      }
    );

    const paddleData = await paddleRes.json().catch(() => ({}));

    if (!paddleRes.ok) {
      console.error("Paddle cancel error:", paddleData);
      return NextResponse.json(
        {
          error:
            paddleData?.error?.detail ||
            "Failed to cancel subscription in Paddle.",
        },
        { status: paddleRes.status }
      );
    }

    return NextResponse.json({ canceled: true }, { status: 200 });
  } catch (err) {
    console.error("Cancel route error:", err);
    return NextResponse.json(
      { error: "Unexpected error while canceling subscription." },
      { status: 500 }
    );
  }
}