import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import Setupf, { type SetupData } from "@/components/features/Setup/Setup";

export const dynamic = "force-dynamic";

const supabaseAdmin =
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
      )
    : null;

export default async function SetupAuthGuard() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  let isPro = false;
  let initialData: SetupData | undefined = undefined;

  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from("widgets")
      .select(
        "id, business_name, website_domain, recipient_email, offer_summary, brand_color, position, plan"
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("Error fetching widget in SetupAuthGuard:", error);
    }

    if (data) {
      isPro = data.plan === "pro";

      initialData = {
        widgetId: data.id ? String(data.id) : undefined,
        stepInfo: {
          businessName: data.business_name ?? "",
          websiteDomain: data.website_domain ?? "",
          notificationEmail: data.recipient_email ?? "",
          offerSummary: data.offer_summary ?? "",
        },
        stepStyle: {
          buttonColor: data.brand_color ?? "#3B82F6",
          position:
            data.position === "bottom-left" ? "bottom-left" : "bottom-right",
        },
      };
    }
  }

  return <Setupf isPro={isPro} initialData={initialData} />;
}