"use server";

import { requireAuthenticatedUser } from "../actions"; // عدّل المسار حسب مكان الملف المساعد
import { createServerSupabase } from "@/supabase/server";
import type { StepStyleData, WidgetPosition } from "./StepStyle";

export interface SaveWidgetStyleResult {
  ok: boolean;
  error?: string;
  data?: {
    brand_color: string;
    position: WidgetPosition;
  };
}

function sanitizeHexColor(input: string): string | null {
  const trimmed = input.trim();
  const normalized = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  if (/^#[0-9A-Fa-f]{6}$/.test(normalized)) {
    return normalized.toUpperCase();
  }
  return null;
}

function sanitizePosition(input: string): WidgetPosition {
  return input === "bottom-left" ? "bottom-left" : "bottom-right";
}

export async function saveWidgetStyle(
  input: StepStyleData
): Promise<SaveWidgetStyleResult> {
  try {
    const { userId, error: authError } = await requireAuthenticatedUser();

    if (authError || !userId) {
      return {
        ok: false,
        error: "You must be signed in to save widget settings.",
      };
    }

    const validColor = sanitizeHexColor(input.buttonColor);
    if (!validColor) {
      return {
        ok: false,
        error: "Please choose a valid 6-digit HEX color (e.g. #5B6CFF).",
      };
    }

    const validPosition = sanitizePosition(input.position);
    const supabase = createServerSupabase();

    const { data: updatedWidget, error } = await supabase
      .from("widgets")
      .update({
        brand_color: validColor,
        position: validPosition,
      })
      .eq("user_id", userId)
      .select("id")
      .maybeSingle();

    if (error) {
      return {
        ok: false,
        error: error.message || "Failed to save widget style.",
      };
    }

    if (!updatedWidget) {
      return {
        ok: false,
        error: "Widget record not found. Please complete Step 1 first.",
      };
    }

    return {
      ok: true,
      data: {
        brand_color: validColor,
        position: validPosition,
      },
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unexpected error while saving.";
    return {
      ok: false,
      error: message,
    };
  }
}