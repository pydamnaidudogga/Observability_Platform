import crypto from "crypto";
import { serverEnv } from "@/lib/env/server";

export function createInvitationToken() {
  const raw = crypto.randomBytes(24).toString("base64url");
  const hash = crypto.createHash("sha256").update(`${raw}:${serverEnv.ingestPepper}`).digest("hex");
  return { raw, hash };
}

export function hashInvitationToken(raw: string) {
  return crypto.createHash("sha256").update(`${raw}:${serverEnv.ingestPepper}`).digest("hex");
}
