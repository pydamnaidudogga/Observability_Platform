import { NextRequest, NextResponse } from "next/server";
import { ingestBatchSchema } from "@/lib/validation/events";
import { authenticateIngestKey } from "@/lib/ingest/authenticate";
import { enforceOrgRateLimit } from "@/lib/rate-limit";
import { processBatch } from "@/lib/ingest/process-batch";
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateIngestKey(request.headers.get("authorization"));
    await enforceOrgRateLimit(auth.orgId);
    const body = await request.json();
    const parsed = ingestBatchSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Malformed event batch", details: parsed.error.flatten() }, { status: 400 });
    await processBatch({ orgId: auth.orgId, apiKeyId: auth.apiKeyId, events: parsed.data.events });
    return NextResponse.json({ ok: true, accepted: parsed.data.events.length });
  } catch (error) {
    const status = typeof error === "object" && error && "status" in error ? Number((error as { status?: number }).status) : 500;
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unexpected error" }, { status });
  }
}
