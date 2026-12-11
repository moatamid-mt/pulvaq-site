"use server";

import { createServerSupabase } from "@/supabase/server";

export type WidgetPosition = "bottom-right" | "bottom-left";

export interface PublicWidgetConfig {
  id: string;
  businessName: string;
  buttonColor: string;
  position: WidgetPosition;
}

export interface GetPublicWidgetResult {
  ok: boolean;
  error?: string;
  widget?: PublicWidgetConfig;
}

function normalizePosition(value: unknown): WidgetPosition {
  return value === "bottom-left" ? "bottom-left" : "bottom-right";
}

function normalizeColor(value: unknown): string {
  if (typeof value === "string" && /^#[0-9A-Fa-f]{6}$/.test(value.trim())) {
    return value.trim().toUpperCase();
  }
  return "#000000";
}

export async function getPublicWidgetById(
  widgetId: string
): Promise<GetPublicWidgetResult> {
  try {
    const trimmedId = widgetId?.trim();
    if (!trimmedId) {
      return {
        ok: false,
        error: "Missing widget ID.",
      };
    }

    const supabase = createServerSupabase();

    const { data, error } = await supabase
      .from("widgets")
      .select("id, business_name, brand_color, position")
      .eq("id", trimmedId)
      .maybeSingle();

    if (error) {
      return {
        ok: false,
        error: error.message || "Failed to load widget configuration.",
      };
    }

    if (!data) {
      return {
        ok: false,
        error: "Widget not found.",
      };
    }

    return {
      ok: true,
      widget: {
        id: String(data.id),
        businessName:
          typeof data.business_name === "string" && data.business_name.trim()
            ? data.business_name.trim()
            : "Assistant",
        buttonColor: normalizeColor(data.brand_color),
        position: normalizePosition(data.position),
      },
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unexpected error loading widget.";
    return {
      ok: false,
      error: message,
    };
  }
}