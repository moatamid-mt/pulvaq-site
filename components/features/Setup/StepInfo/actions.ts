"use server";

import { createServerSupabase } from "@/supabase/server";
import { requireAuthenticatedUser } from "../actions";
import { stepInfoSchema, type StepInfoData } from "./stepInfoSchema";

export async function saveStepInfo(rawData: StepInfoData) {
  try {
    const { userId, error: authError } = await requireAuthenticatedUser();
    if (authError || !userId) {
      return { ok: false, error: authError ?? "Unauthorized" };
    }

    const parsed = stepInfoSchema.safeParse(rawData);
    if (!parsed.success) {
      return { ok: false, error: "Invalid form data" };
    }

    const supabase = await createServerSupabase();

    const { data, error } = await supabase
      .from("widgets")
      .upsert(
        {
          user_id: userId,
          business_name: parsed.data.businessName,
          website_domain: parsed.data.websiteDomain,
          recipient_email: parsed.data.notificationEmail,
          offer_summary: parsed.data.offerSummary,
        },
        { onConflict: "user_id" }
      )
      .select("id")
      .single();

    if (error) {
      console.error("[saveStepInfo] Supabase error:", error);
      return { ok: false, error: error.message };
    }

    return { ok: true, data: { id: data?.id } };
  } catch (err) {
    console.error("[saveStepInfo] Unexpected error:", err);
    const message =
      err instanceof Error ? err.message : "Unexpected error while saving.";
    return { ok: false, error: message };
  }
}