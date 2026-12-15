import { env } from "cloudflare:workers";
import { and, asc, desc, eq, gte, ne } from "drizzle-orm";
import { headers } from "next/headers";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { filmEvent, filmPhase } from "@/lib/cinema";
import { getDb } from "@/db";
import { castingApplications, events, inquiries, contacts, inquiryLinks, tasks, touches } from "@/db/schema";

export async function katyaAdmin() {
  const user = await getChatGPTUser();
  const owner = env.KATYA_ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(owner && user && user.email.toLowerCase() === owner);
}

// No public request inserts or republishes events. The initial editorial item
// stays editable through the regular owner-only agenda, without a data migration.
async function filmSettings(db: ReturnType<typeof getDb>) {
  const saved = await db.select().from(events).where(eq(events.id, filmEvent.id)).get();
  return saved ?? filmEvent;
}

export async function upcoming() {
  const now = Date.now();
  if (!env.DB) return { regular: null, film: null, now };
  const db = getDb();
  const [regular, film] = await Promise.all([
    db.select().from(events)
      .where(and(eq(events.published, true), gte(events.startsAt, now), ne(events.id, filmEvent.id)))
      .orderBy(asc(events.startsAt)).limit(12).all().catch(() => null),
    filmPhase(now) === "past" ? null : filmSettings(db).catch(() => null),
  ]);
  return { regular, film: film?.published ? film : null, now };
}

export async function adminData() {
  const db = getDb();
  const agenda = Promise.all([
    db.select().from(events).where(ne(events.id, filmEvent.id)).orderBy(desc(events.startsAt)).all(),
    filmSettings(db),
  ]).then(([regular, film]) => [...regular, film].sort((a, b) => b.startsAt - a.startsAt));
  const [eventsList, inbox, casting, people, links, actions, history] = await Promise.all([
    agenda,
    db.select().from(inquiries).orderBy(desc(inquiries.receivedAt)).all(),
    db.select().from(castingApplications).orderBy(desc(castingApplications.receivedAt)).all(),
    db.select().from(contacts).orderBy(desc(contacts.updatedAt)).all(),
    db.select().from(inquiryLinks).all(),
    db.select().from(tasks).orderBy(asc(tasks.due), desc(tasks.createdAt)).all(),
    db.select().from(touches).orderBy(desc(touches.createdAt)).all(),
  ]);
  return { events: eventsList, inquiries: inbox, casting, contacts: people, links,
    tasks: actions, touches: history, now: Date.now() };
}

export type AdminData = Awaited<ReturnType<typeof adminData>>;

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
