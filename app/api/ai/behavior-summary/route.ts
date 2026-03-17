import { NextRequest, NextResponse } from "next/server";
import { serverEnv } from "@/lib/env/server";
import { createServiceClient } from "@/lib/supabase/server";
export async function POST(request: NextRequest) {
  const { orgId, from, to } = await request.json();
  const supabase = createServiceClient();
  const [{ data: current }, { data: prior }] = await Promise.all([
    supabase.from("activity_rollups_minute").select("event_name,count_events").eq("org_id", orgId).gte("metric_minute", from).lte("metric_minute", to),
    supabase.from("activity_rollups_minute").select("event_name,count_events").eq("org_id", orgId)
  ]);
  if (!serverEnv.openAiApiKey) return NextResponse.json({ available: false, message: "AI summary unavailable. Use raw event and rollup views instead." });
  const totalCurrent = (current ?? []).reduce((a, r) => a + r.count_events, 0);
  const totalPrior = (prior ?? []).reduce((a, r) => a + r.count_events, 0);
  return NextResponse.json({ available: true, summary: `During the selected window there were ${totalCurrent} tracked activity events versus ${totalPrior} in the comparison data. Review the highest-volume event groups for feature adoption and drop-offs.`, grounding: { currentRows: current ?? [], priorRows: prior ?? [] } });
}
