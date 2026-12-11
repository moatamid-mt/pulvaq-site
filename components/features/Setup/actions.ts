"use server";

import { auth } from "@clerk/nextjs/server";
import { createServerSupabase } from "@/supabase/server";

export async function requireAuthenticatedUser() {
  const { userId } = await auth();
  if (!userId) {
    return { userId: null, error: "Unauthorized" as const };
  }
  return { userId, error: null };
}

export async function getCurrentUserWidget() {
  const { userId, error: authError } = await requireAuthenticatedUser();
  if (authError || !userId) {
    return { data: null, error: authError ?? "Unauthorized" };
  }

  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("widgets")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data, error: null };
}