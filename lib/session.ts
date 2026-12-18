import crypto from "node:crypto";
import { cookies } from "next/headers";
import { findEmployeeById } from "@/lib/db";
import type { Employee } from "@/lib/types";

const COOKIE_NAME = "cp_session";

function getSecret(): string {
  return (
    process.env.SESSION_SECRET?.trim() || "crystal-people-lite-dev-secret"
  );
}

function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
}

export function encodeSessionToken(employeeId: string): string {
  const sig = signPayload(employeeId);
  return `${employeeId}.${sig}`;
}

export function decodeSessionToken(token: string): string | null {
  const dotIdx = token.lastIndexOf(".");
  if (dotIdx <= 0) return null;
  const employeeId = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expected = signPayload(employeeId);

  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return employeeId;
}

export async function getSessionEmployee(): Promise<Employee | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  if (!raw) return null;

  const employeeId = decodeSessionToken(raw);
  if (!employeeId) return null;

  return findEmployeeById(employeeId);
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
