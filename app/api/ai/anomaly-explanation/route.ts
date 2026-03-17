import { NextRequest, NextResponse } from "next/server";
import { serverEnv } from "@/lib/env/server";
import { createServiceClient } from "@/lib/supabase/server";
export async function POST(request: NextRequest) {
  const { alertId } = await request.json();
  const { data: alert } = await createServiceClient().from("alerts").select("*").eq("id", alertId).single();
  if (!alert) return NextResponse.json({ error: "Alert not found" }, { status: 404 });
  if (!serverEnv.openAiApiKey) return NextResponse.json({ available: false, message: "AI explanation unavailable. Core alert data remains available." });
  return NextResponse.json({ available: true, explanation: `Observed ${alert.kind} anomaly: ${alert.title}. Current value ${alert.current_value} versus baseline ${alert.baseline_value} for ${alert.deviation_duration_minutes} minutes. Investigate recent deploys, traffic shifts, and dependency latency.` });
}
