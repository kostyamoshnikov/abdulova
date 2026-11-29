import { env } from "cloudflare:workers";
import { and, asc, desc, eq, gte } from "drizzle-orm";
import { headers } from "next/headers";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { castingApplications, events, inquiries } from "@/db/schema";

export async function katyaAdmin() {
  const user = await getChatGPTUser();
  const owner = env.KATYA_ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(owner && user && user.email.toLowerCase() === owner);
}

export async function upcoming() {
  try {
    return await getDb().select().from(events)
      .where(and(eq(events.published, true), gte(events.startsAt, Date.now())))
      .orderBy(asc(events.startsAt)).limit(12).all();
  } catch {
    return null;
  }
}

export async function adminData() {
  const db = getDb();
  return Promise.all([
    db.select().from(events).orderBy(desc(events.startsAt)).limit(100).all(),
    db.select().from(inquiries).orderBy(desc(inquiries.receivedAt)).limit(100).all(),
    db.select().from(castingApplications).orderBy(desc(castingApplications.receivedAt)).limit(100).all(),
  ]);
}

export function reply(status: number, message: string, id?: string) {
  return Response.json({ message, ...(id ? { id } : {}) }, {
    status, headers: { "Cache-Control": "no-store" },
  });
}

export async function sameOriginJson(request: Request, additionalOrigin?: string) {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");
  if (!origin || (origin !== new URL(request.url).origin && origin !== additionalOrigin)) return null;
  if (!requestHeaders.get("content-type")?.toLowerCase().startsWith("application/json")) return null;
  if (Number(requestHeaders.get("content-length") || 0) > 12000) return null;
  try {
    const text = await request.text();
    const value = text.length <= 12000 ? JSON.parse(text) : null;
    return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

export function stringValue(input: Record<string, unknown>, key: string, max: number) {
  const data = input[key];
  if (typeof data !== "string") return "";
  const normalized = data.trim();
  return normalized.length <= max ? normalized : "";
}

export function isId(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
