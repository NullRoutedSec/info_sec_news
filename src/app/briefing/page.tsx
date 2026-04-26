import { BriefingPage } from "@/components/briefing/BriefingPage";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const revalidate = 600;

export default async function Briefing() {
  let briefing = null;
  let archive: typeof briefing[] | [] = [];

  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("briefings")
      .select("*")
      .order("date", { ascending: false })
      .limit(30);

    if (data && data.length > 0) {
      briefing = data[0];
      archive = data.slice(1);
    }
  } catch (e) {
    console.error("[Briefing] Failed to load:", e);
  }

  return <BriefingPage briefing={briefing} archive={archive as never} />;
}
