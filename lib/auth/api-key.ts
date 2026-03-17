import crypto from "crypto";
import { serverEnv } from "@/lib/env/server";
export function hashApiKey(rawKey: string) {
  return crypto.createHash("sha256").update(`${rawKey}:${serverEnv.ingestPepper}`).digest("hex");
}
export function buildApiKey() {
  const prefix = `obs_${crypto.randomBytes(6).toString("hex")}`;
  const secret = crypto.randomBytes(24).toString("hex");
  const rawKey = `${prefix}.${secret}`;
  return { prefix, rawKey, keyHash: hashApiKey(rawKey) };
}
