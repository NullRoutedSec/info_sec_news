import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

/**
 * Constant-time comparison of the request's Authorization header against CRON_SECRET.
 * Prevents timing attacks against the cron secret.
 *
 * Returns true if authorized, false otherwise.
 * If CRON_SECRET is not set, returns false (deny by default).
 */
export function isAuthorizedCron(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return false;

  const authHeader = request.headers.get("authorization");
  if (!authHeader) return false;

  const expected = `Bearer ${cronSecret}`;

  // Length-mismatched buffers crash timingSafeEqual — bail early
  if (authHeader.length !== expected.length) return false;

  const a = Buffer.from(authHeader);
  const b = Buffer.from(expected);
  return timingSafeEqual(a, b);
}
