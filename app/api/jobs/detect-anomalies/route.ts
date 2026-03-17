import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
export async function POST() {
  const { error } = await createServiceClient().rpc("run_demo_anomaly_detection");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
