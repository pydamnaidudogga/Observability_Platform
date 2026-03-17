import { z } from "zod";
const base = z.object({ externalEventId: z.string().min(3), happenedAt: z.string().datetime(), sessionId: z.string().optional().nullable(), anonymousId: z.string().optional().nullable(), userId: z.string().optional().nullable() });
export const ingestEventSchema = z.discriminatedUnion("type", [
  base.extend({ type: z.literal("error"), payload: z.object({ message: z.string().min(1), errorType: z.string().min(1), stackTrace: z.string().min(1), release: z.string().optional().nullable(), environment: z.string().optional().nullable(), metadata: z.record(z.any()).optional().nullable() }) }),
  base.extend({ type: z.literal("activity"), payload: z.object({ name: z.string().min(1), path: z.string().optional().nullable(), properties: z.record(z.any()).optional().nullable() }) }),
  base.extend({ type: z.literal("trace"), payload: z.object({ operation: z.string().min(1), durationMs: z.number().nonnegative(), status: z.enum(["ok", "error"]).default("ok"), route: z.string().optional().nullable(), metadata: z.record(z.any()).optional().nullable() }) })
]);
export const ingestBatchSchema = z.object({ events: z.array(ingestEventSchema).min(1).max(500) });
export type IngestEventInput = z.infer<typeof ingestEventSchema>;
